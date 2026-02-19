# Node Fragger: The Interactive Physics Whiteboard
**College Presentation Script**

## 1. Introduction (The Hook)
*Standing next to the screen (or pointing to the "Static Drawing")*
"Good morning everyone. We've all sat in physics classes where the teacher draws a ball on a whiteboard and draws an arrow pointing down labeled 'gravity'. 
And we all have to *imagine* the ball falling. We have to *imagine* the collision. We have to *imagine* the physics.
Why? Because whiteboards are **dead**. They are static surfaces for static ideas."

## 2. The Problem
"For young students, this abstraction is the biggest barrier to learning. 
- They see a circle, not a weight.
- They see a line, not a slope.
- Physics is dynamic, but our teaching tools are stuck in the stone age.
Existing simulators are complex, clunky, and don't feel like drawing. You lose the flow of the classroom."

## 3. The Solution: Node Fragger
"I built **Node Fragger** to bridge this gap. It looks and feels like a simple drawing app. You have your pen, your eraser, your canvas. 
But it has a secret engine under the hood."

**(Demo Action: Draw a ground line and a few shapes - a square, a circle, a triangle)**
"Here I am, just drawing shapes. Looks like any paint app."

**(Demo Action: Select the shapes)**
"But with one click..." 

**(Demo Action: Physics > Start Interactive Mode)**
"...I turn on the laws of physics."
*(Objects fall and hit the ground)*

## 4. Feature Showcase (The "Magic")
"This isn't just a pre-rendered video. This is real-time."

**(Demo Action: Drag the circle with your mouse and throw it)**
"I can grab this 'planet', pick it up, and throw it. Notice how it bounces? That's real rigid-body physics running live in the browser."

**(Demo Action: Build a lever/seesaw)**
"Teachers can now build experiments in seconds. 
1. Draw a triangle (fulcrum).
2. Draw a long rectangle (plank).
3. Draw a heavy box on one side."
*(Start Simulation)*
"Now drop a weight on the other side. Boom. You just taught leverage, torque, and gravity without a single formula."

## 5. Technical Highlights
"For the tech enthusiasts here, this project is built with:
- **React 19**: For the modern, responsive UI.
- **Matter.js**: The 2D physics engine powering the simulation.
- **Custom Canvas Renderer**: I wrote a custom rendering pipeline to ensure the physics objects look exactly like the original hand-drawn strokes. It bridges the gap between vector art and physics bodies seamlessly."

## 6. Conclusion
"Node Fragger changes the question from 'Imagine if this fell...' to 'Watch what happens when this falls.'
It turns every whiteboard into a physics lab, and makes learning intuitive, interactive, and alive.
Thank you."
