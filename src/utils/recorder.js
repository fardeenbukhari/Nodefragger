/**
 * Transform Recorder and Curve Simplification Utilities
 */

/**
 * Douglas-Peucker algorithm for curve simplification
 * @param {Array} points - Array of samples
 * @param {number} epsilon - Tolerance threshold
 * @param {string} key - The property to check (e.g., 'x', 'y', 'rotation')
 */
export function simplifyPath(points, epsilon, key) {
    if (points.length <= 2) return points;

    let dmax = 0;
    let index = 0;
    const end = points.length - 1;

    for (let i = 1; i < end; i++) {
        const d = perpendicularDistance(points[i], points[0], points[end], key);
        if (d > dmax) {
            index = i;
            dmax = d;
        }
    }

    if (dmax > epsilon) {
        const res1 = simplifyPath(points.slice(0, index + 1), epsilon, key);
        const res2 = simplifyPath(points.slice(index), epsilon, key);
        return [...res1.slice(0, res1.length - 1), ...res2];
    } else {
        return [points[0], points[end]];
    }
}

function perpendicularDistance(p, p1, p2, key) {
    // For 1D values over time, we treat (t, val) as a 2D point
    const x = p.t;
    const y = p[key];
    const x1 = p1.t;
    const y1 = p1[key];
    const x2 = p2.t;
    const y2 = p2[key];

    const numerator = Math.abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1);
    const denominator = Math.sqrt((y2 - y1) ** 2 + (x2 - x1) ** 2);
    return numerator / (denominator || 1);
}

/**
 * Threshold-based sampler
 */
export class TransformRecorder {
    constructor(objectId, thresholds = { position: 0.5, scale: 0.01, rotation: 0.008 }) {
        this.objectId = objectId;
        this.thresholds = thresholds;
        this.samples = [];
        this.startTime = 0;
        this.isRecording = false;
        this.lastRecordedSample = null;
    }

    start(initialTransform = null) {
        this.samples = [];
        this.startTime = performance.now();
        this.isRecording = true;
        this.lastRecordedSample = null;

        // Immediately record the initial state at t=0
        if (initialTransform) {
            this.record(initialTransform);
        }
    }

    stop() {
        this.isRecording = false;
        return {
            objectId: this.objectId,
            samples: this.samples
        };
    }

    record(transform) {
        if (!this.isRecording) return;

        const now = performance.now();
        const t = now - this.startTime;

        const currentSample = {
            t,
            x: transform.translateX || 0,
            y: transform.translateY || 0,
            scale: transform.scale || 1,
            rotation: transform.rotation || 0
        };

        if (!this.lastRecordedSample || this.shouldRecord(currentSample)) {
            this.samples.push(currentSample);
            this.lastRecordedSample = currentSample;
        }
    }

    shouldRecord(sample) {
        if (!this.lastRecordedSample) return true;

        const last = this.lastRecordedSample;
        const dx = Math.abs(sample.x - last.x);
        const dy = Math.abs(sample.y - last.y);
        const ds = Math.abs(sample.scale - last.scale);
        const dr = Math.abs(sample.rotation - last.rotation);

        return dx > this.thresholds.position ||
            dy > this.thresholds.position ||
            ds > this.thresholds.scale ||
            dr > this.thresholds.rotation;
    }
}

/**
 * Process raw samples into simplified tracks
 */
export function processRecordedSamples(samples, tolerances = { x: 0.5, y: 0.5, scale: 0.01, rotation: 0.008 }) {
    if (samples.length < 2) return null;

    return {
        x: simplifyPath(samples, tolerances.x, 'x'),
        y: simplifyPath(samples, tolerances.y, 'y'),
        scale: simplifyPath(samples, tolerances.scale, 'scale'),
        rotation: simplifyPath(samples, tolerances.rotation, 'rotation')
    };
}
