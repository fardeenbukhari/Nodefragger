
2.1 Current State of Research
Review relevant research papers, articles, and existing solutions:

2.1.1 Key Research Paper/Solution 1
Title: PhET: Interactive Simulations for Teaching and Learning Physics
Authors: Perkins, K., Adams, W., Dubson, M., Finkelstein, N., Reid, S., Wieman, C., & LeMaster, R.
Year: 2006 Venue: The Physics Teacher
Key Contribution: This landmark paper introduces PhET simulations, demonstrating that students engaged with interactive simulations explore more concepts and ask more questions than students using static equipment. It emphasizes the importance of visual models in connecting real-world phenomena to abstract physics concepts.
Relevance: This establishes the pedagogical foundation for "GravityPro". It proves that interactive visualization is superior to static instruction, validating the core mission of replacing static whiteboard drawings with dynamic simulations.

2.1.2 Key Research Paper/Solution 2
Title: Mathematical Sketching: A New Approach for Creating and Exploring Dynamic Illustrations
Authors: LaViola Jr, J. J., & Zeleznik, R. C.
Year: 2004 Venue: ACM Transactions on Graphics (SIGGRAPH)
Key Contribution: This research introduced "mathematical sketching," allowing users to write mathematical expressions and draw diagrams that interact dynamically. It pioneered the concept of handwriting-driven physics simulations.
Relevance: This informs the interaction model of "GravityPro". While LaViola focused on math expressions, our project focuses on "freehand drawing as input" for physics bodies, adopting the same philosophy that natural sketching is an intuitive interface for physics.

2.1.3 Key Research Paper/Solution 3
Title: Physics Playground: Designing a Game for Fostering and Assessing Physics Understanding
Authors: Shute, V., Ventura, M., & Kim, Y. J.
Year: 2013 Venue: International Conference on Artificial Intelligence in Education
Key Contribution: The authors developed a 2D physics game where students solve puzzles by drawing simple machines (levers, pendulums). It demonstrated that "stealth assessment" within a drawing game can accurately measure physics understanding better than traditional tests.
Relevance: This supports the "gamification" aspect of GravityPro. It shows that the specific mechanic of "drawing objects to solve physics problems" (which is GravityPro's core mechanic) is a scientifically validated method for teaching Newtonian mechanics.

2.1.4 Key Research Paper/Solution 4
Title: Algodoo (formerly Phun) - 2D Physics Sandbox
Authors: Emil Ernerfeldt (Algoryx Simulation)
Year: 2008 Venue: Master's Thesis / Commercial Software
Key Contribution: While not a traditional academic paper, Algodoo defined the genre of "2D Physics Sandboxes" for education. It uses a polygon-based physics engine to allow unrestricted creation of machinery, fluids, and optics.
Relevance: Algodoo is the direct competitor and inspiration. GravityPro aims to be a "web-first, whiteboard-native" version of this. Unlike Algodoo which is complex software, GravityPro focuses on the "teacher standing at a whiteboard" use case with a simpler, touch-friendly UI.

2.1.5 Key Research Paper/Solution 5
Title: Assessing the Effectiveness of Interactive Physics Simulations
Authors: Adams, W. K., et al.
Year: 2008 Venue: AIP Conference Proceedings
Key Contribution: This study found that students using simulations in "real-time" classroom demonstrations performed significantly better on conceptual questions than those seeing static diagrams. It highlights that *interactivity* (manipulating variables live) is key, not just *animation*.
Relevance: This justifies the "Realtime Interactive Physics Mode" feature added to GravityPro. It confirms that simply playing a video isn't enough; the teacher must be able to drag, throw, and manipulate objects live in front of the class to maximize learning.

2.2 Comparative Analysis Table
| Paper/Solution | Year | Technology/Approach | Strengths | Limitations | Relevance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PhET Simulations** | 2006 | Java/HTML5 | Pedagogically validated, highly accessible | Pre-set scenarios; limited creative freedom (canvas is not open) | Foundation for interactive learning; GravityPro targets the "open canvas" gap. |
| **Algodoo** | 2008 | Desktop App (C++) | Powerful 2D physics engine, fluid/optics support | Complex UI, requires installation, steep learning curve | Primary competitor; GravityPro offers a simplified, web-based alternative. |
| **Physics Playground** | 2013 | Game (Flash/Unity) | Stealth assessment, engaging gamification | Task-specific puzzles, not a teacher demonstration tool | Validates "drawing" as a physics input mechanism. |
| **Math. Sketching** | 2004 | Gesture Interface | Natural handwriting recognition | Focused on math graphs, not rigid body mechanics | Precursor to our "sketch-to-physics" interface approach. |
| **Interactive Physics** | 2008 | Methodology (Real-time) | Focus on active engagement | Concept-based, not a specific modern tool | Supports the theoretical need for GravityPro's interactivity. |

2.3 Research Gap and Innovation
Based on the literature review, identify:
• **Existing gaps**: Current solutions fall into two extremes: complex desktop software like Algodoo (high learning curve, installation required) or pre-baked simulations like PhET (limited freedom, confined scenarios). There is a significant lack of "zero-friction" tools that allow teachers to simply *draw* on a whiteboard and have those drawings immediately behave with physical properties in a web browser.
• **Your innovation**: GravityPro addresses this by implementing a **"Whiteboard-First/Physics-Second"** architecture. It uses a custom rendering pipeline on top of a lightweight JavaScript physics engine (Matter.js) to preserve the aesthetic of a hand-drawn diagram while enabling rigorous physical simulation.
• **Novelty**: The novelty lies in the seamless integration of **React 19** for modern web accessibility with a **gesture-based physics interface**. Unlike Algodoo, it runs in any browser without installation, and unlike PhET, it offers an infinite, open canvas for improvisation.

3. Target Selection
3.1 Target Publication/Presentation Venue
Primary Target Venue Type: Conference
• [ ] Journal - Name: IEEE Transactions on Learning Technologies (TLT)
Expected Impact Factor/Ranking: 4.43 (Q1)
Submission Deadline: TBD
• [x] Conference - Name: **IEEE International Conference on Advanced Learning Technologies (ICALT)**
Conference Ranking/Category: IEEE Computer Society Rank B
Abstract Submission Deadline: January 15 (Annual)
Paper Submission Deadline: February 01 (Annual)
• [ ] Others (Specify): ________________________________________________________________
Details: _________________________________________________________________

3.2 Justification for Target Selection
Explain why this venue is appropriate for your project:
• **Alignment**: ICALT focuses specifically on "Advanced Learning Technologies," which perfectly describes a web-based, AI-enhanced physics simulator.
• **Audience**: Observations from both computer scientists and educators, bridging the gap between our technical implementation (React/Matter.js) and pedagogical goals.
• **Standards**: IEEE conferences are the standard for engineering and technology research. A publication here validates the technical robustness of the simulation engine.

4. Additional Notes
4.1 References
List all references in IEEE format:
[1] K. Perkins et al., "PhET: Interactive Simulations for Teaching and Learning Physics," *The Physics Teacher*, vol. 44, no. 1, pp. 18-23, 2006.
[2] J. J. LaViola Jr. and R. C. Zeleznik, "Mathematical sketching: a new approach for creating and exploring dynamic illustrations," in *ACM SIGGRAPH 2004 Papers*, 2004, pp. 432-440.
[3] V. Shute, M. Ventura, and Y. J. Kim, "Physics Playground: Designing a Game for Fostering and Assessing Physics Understanding," in *Proc. 16th Int. Conf. Artif. Intell. Educ.*, 2013, pp. 534-543.
[4] E. Ernerfeldt, "Algodoo," Algoryx Simulation, Umeå, Sweden, 2008. [Online Software].
[5] W. K. Adams et al., "Assessing the Effectiveness of Interactive Physics Simulations," in *AIP Conference Proceedings*, vol. 1064, no. 1, 2008, pp. 1-4.
[6] R. R. Hake, "Interactive-engagement versus traditional methods: A six-thousand-student survey of mechanics test data for introductory physics courses," *American Journal of Physics*, vol. 66, no. 1, pp. 64-74, 1998.
