export const seedSkills = [
  {
    id: "chess",
    name: "Chess",
    category: "Strategy & Mind Games",
    description: "Master tactical calculation, opening repertoires, positional strategy, and endgame mastery.",
    icon: "Crown"
  },
  {
    id: "guitar",
    name: "Guitar & Music",
    category: "Arts & Musical Instruments",
    description: "Learn acoustic and electric guitar: chord progressions, strumming patterns, fretboard theory, and soloing.",
    icon: "Music"
  },
  {
    id: "mathematics",
    name: "Mathematics",
    category: "STEM & Logic",
    description: "Build deep intuitive problem-solving in calculus, linear algebra, discrete math, and probability.",
    icon: "Calculator"
  },
  {
    id: "machine-learning",
    name: "Machine Learning & AI",
    category: "Technology & AI",
    description: "Understand foundational ML algorithms, deep learning neural networks, transformers, and model evaluation.",
    icon: "Cpu"
  },
  {
    id: "web-development",
    name: "Full-Stack Web Development",
    category: "Coding & Software",
    description: "Modern web architecture with React, Node.js, databases, REST APIs, and responsive design.",
    icon: "Code"
  },
  {
    id: "spanish",
    name: "Spanish Language",
    category: "Languages & Linguistics",
    description: "Develop conversational fluency, grammar foundation, listening comprehension, and vocabulary.",
    icon: "Languages"
  },
  {
    id: "tennis",
    name: "Tennis & Athletics",
    category: "Sports & Physical Fitness",
    description: "Refine stroke mechanics, footwork agility, serve techniques, match temperament, and tactical play.",
    icon: "Activity"
  }
];

export const seedRoadmaps = {
  "chess": {
    "beginner": [
      { id: "c-b-1", title: "Piece Movements and Special Rules", duration: "2 hours", description: "Learn how each piece moves, captures, castling, en passant, and pawn promotion.", keyTakeaways: ["Legal moves of all 6 pieces", "Castling criteria", "En passant rule", "Check vs Checkmate vs Stalemate"], exercise: "Play 3 games against a 600-rated bot focusing only on making legal moves and keeping pieces defended." },
      { id: "c-b-2", title: "Core Tactical Motifs (Forks, Pins & Skewers)", duration: "4 hours", description: "Recognize the fundamental tactical patterns that win material in casual and club games.", keyTakeaways: ["Knight & Queen forks", "Absolute vs relative pins", "Skewering valuable pieces"], exercise: "Solve 20 fork and pin puzzles on Lichess or Chess.com." },
      { id: "c-b-3", title: "Opening Principles: Control the Center", duration: "3 hours", description: "Golden rules of the opening: occupy the center, develop minor pieces, king safety.", keyTakeaways: ["e4/d4 center dominance", "Develop knights before bishops", "Do not move the same piece twice", "Castle within the first 8 moves"], exercise: "Review your last 5 games: count how many moves it took you to castle." },
      { id: "c-b-4", title: "Basic Checkmating Patterns", duration: "3 hours", description: "Execute checkmates reliably: Queen + King, Rook + King, and ladder checkmates with two rooks.", keyTakeaways: ["Rook rolling ladder mate", "Box method with Queen and King", "Avoiding stalemates when winning"], exercise: "Set up King + Rook vs King on a board and achieve checkmate under 15 moves 3 times in a row." }
    ],
    "intermediate": [
      { id: "c-i-1", title: "Advanced Tactics: Deflection, Decoy & Discovered Attacks", duration: "6 hours", description: "Calculate complex combinations requiring removal of the defender and discovered checks.", keyTakeaways: ["Double check mechanics", "X-ray attacks", "Overloaded pieces"], exercise: "Solve 30 intermediate tactics rating 1400-1600." },
      { id: "c-i-2", title: "Pawn Structure and Weaknesses", duration: "5 hours", description: "Understand isolated pawns, backward pawns, doubled pawns, and outposts for knights.", keyTakeaways: ["Good vs Bad bishops", "Creating pawn outposts on d5/e5", "Pawn breaks to open files"], exercise: "Analyze Capablanca vs Tartakower (1924) focusing on pawn structure." },
      { id: "c-i-3", title: "Solid Opening Repertoires (Italian & Queen's Gambit)", duration: "8 hours", description: "Develop an intentional repertoire as White and Black with strategic plans rather than mere memorization.", keyTakeaways: ["Plans in the Giuoco Piano", "Exchange variations in Queen's Gambit", "Defenses against 1.e4 and 1.d4"], exercise: "Create an opening study with 5 branches for your preferred opening." },
      { id: "c-i-4", title: "Essential Rook Endgames (Lucena & Philidor Positions)", duration: "6 hours", description: "Master the most common endgame type in chess: bridge building and 3rd rank defense.", keyTakeaways: ["Lucena position bridge technique", "Philidor drawing defense", "Rooks behind passed pawns"], exercise: "Practice Lucena and Philidor against an endgame engine until automatic." }
    ],
    "advanced": [
      { id: "c-a-1", title: "Positional Prophylaxis and Restriction", duration: "10 hours", description: "Learn to think like Petrosian and Karpov: anticipate opponent counterplay before executing your plan.", keyTakeaways: ["Prophylactic moves like h3/a3", "Restricting knight mobility", "Space advantage maintenance"], exercise: "Annotate a Karpov game identifying every prophylactic move." },
      { id: "c-a-2", title: "Complex Endgames & The Principle of Two Weaknesses", duration: "12 hours", description: "Break down fortified defenses by stretching opponent resources across two distant wings.", keyTakeaways: ["Converting slight positional edge", "Triangulation and opposition", "Minor piece imbalances (B vs N)"], exercise: "Solve 10 Dvoretsky endgame manual exercises." },
      { id: "c-a-3", title: "Deep Calculation & Candidate Move Pruning", duration: "10 hours", description: "Systematize calculation techniques using Kotov trees, candidate move trees, and blunder checks.", keyTakeaways: ["Forcing moves order (Checks, Captures, Threats)", "Visualization beyond 4 ply", "Evaluation of quiet terminal positions"], exercise: "Calculate a blindfold tactical study from diagram without touching pieces." }
    ]
  },
  "guitar": {
    "beginner": [
      { id: "g-b-1", title: "Fretboard Anatomy, Tuning & Hand Posture", duration: "2 hours", description: "Fretting hand posture, thumb placement, standard EADGBE tuning, and holding a pick.", keyTakeaways: ["Standard tuning pitch", "Thumb position behind the neck", "Preventing muted strings"], exercise: "Tune guitar with an electronic tuner; practice single-note clean picking on frets 1-4." },
      { id: "g-b-2", title: "The 8 Essential Open Chords (CAGED Open)", duration: "5 hours", description: "Learn C, A, G, E, D, Em, Am, Dm with seamless muscle memory transitions.", keyTakeaways: ["Finger positioning near the fret wire", "Anchor fingers during chord changes", "Clean resonance of all strings"], exercise: "Perform 60-second chord change transitions between G - C - D." },
      { id: "g-b-3", title: "Rhythm & Essential Strumming Patterns", duration: "4 hours", description: "Downstrokes, upstrokes, 4/4 meter strumming with metronome at 60-80 BPM.", keyTakeaways: ["Continuous hand pendulum motion", "Accents on beats 2 and 4", "Muted strums and dynamics"], exercise: "Play along with 'Stand By Me' or 'Knockin on Heaven's Door' using a steady 4/4 pattern." },
      { id: "g-b-4", title: "Introduction to Tablature & Minor Pentatonic Scale", duration: "4 hours", description: "Reading 6-string tabs and playing the 1st position of the A minor pentatonic scale.", keyTakeaways: ["Tab lines vs guitar strings", "Alternate picking basics", "1st box A minor pentatonic shape"], exercise: "Run the A minor pentatonic scale ascending and descending with a metronome at 70 BPM." }
    ],
    "intermediate": [
      { id: "g-i-1", title: "Barre Chords (F and B minor) & Finger Strength", duration: "8 hours", description: "Overcome the F-chord barrier with correct index finger rolling technique and leverage.", keyTakeaways: ["Root 6 and Root 5 barre chord shapes", "Major, minor, 7th movable grips", "Relaxing forearm tension"], exercise: "Play a full progression using only Root-6 and Root-5 barre chords for 10 minutes daily." },
      { id: "g-i-2", title: "Music Theory on the Fretboard: Intervals & Triads", duration: "7 hours", description: "Understand root, third, fifth intervals and how to build triads across string sets 1-2-3 and 2-3-4.", keyTakeaways: ["Major vs minor triad shapes", "Fretboard octave navigation", "Voice leading between chords"], exercise: "Locate and play the C major triad in 3 distinct fretboard positions." },
      { id: "g-i-3", title: "Lead Guitar Techniques: Bends, Slides, Vibrato", duration: "6 hours", description: "Expressive phrasing using half-step and whole-step pitch bends, hammer-ons, and smooth vibrato.", keyTakeaways: ["Supporting bends with two fingers", "Pitch accuracy checking", "Slow controlled wrist vibrato"], exercise: "Record yourself bending the 7th fret G string to pitch and compare against 9th fret test note." }
    ],
    "advanced": [
      { id: "g-a-1", title: "Modal Improvisation (Dorian, Mixolydian, Lydian)", duration: "12 hours", description: "Unlock characteristic modal colors over jazz, blues, and fusion backing tracks.", keyTakeaways: ["Modal parent scales vs tonal centers", "Characteristic intervals (e.g. natural 6 in Dorian)", "Chord-scale relationship"], exercise: "Improvise over an A Dorian funk groove emphasizing F# notes." },
      { id: "g-a-2", title: "Fingerstyle Mastery & Hybrid Picking", duration: "10 hours", description: "Independent basslines with thumb while plucking syncopated melodies with index and ring fingers.", keyTakeaways: ["Travis picking alternating bass", "Hybrid pick-and-finger coordination", "Polyphonic guitar arrangement"], exercise: "Learn and record a 16-measure acoustic fingerstyle standard (e.g. Tommy Emmanuel style)." }
    ]
  },
  "mathematics": {
    "beginner": [
      { id: "m-b-1", title: "Foundations of Algebra & Equation Solving", duration: "4 hours", description: "Linear equations, inequalities, coordinate geometry, and the concept of functions.", keyTakeaways: ["Balance method in algebra", "Slope-intercept form (y = mx + b)", "Domain and range"], exercise: "Solve 15 linear systems using substitution and elimination." },
      { id: "m-b-2", title: "Exponents, Radicals & Quadratic Equations", duration: "5 hours", description: "Factoring polynomials, completing the square, and applying the quadratic formula.", keyTakeaways: ["Factoring difference of squares", "Derivation of quadratic formula", "Discriminant interpretation"], exercise: "Graph 3 parabolas identifying vertex, axis of symmetry, and roots." },
      { id: "m-b-3", title: "Trigonometry & The Unit Circle", duration: "6 hours", description: "Sine, cosine, tangent ratios, radian measure, and navigating the 360-degree unit circle.", keyTakeaways: ["Special triangles (30-60-90, 45-45-90)", "Unit circle coordinates (cos θ, sin θ)", "Pythagorean identity: sin²θ + cos²θ = 1"], exercise: "Derive all coordinates on the unit circle from memory in under 5 minutes." }
    ],
    "intermediate": [
      { id: "m-i-1", title: "Differential Calculus: Limits, Derivatives & Rates of Change", duration: "10 hours", description: "Understanding limits intuitively, epsilon-delta, power rule, product rule, quotient rule, and chain rule.", keyTakeaways: ["Geometric interpretation of derivative as tangent slope", "Chain rule composition", "Optimization problems with critical points"], exercise: "Find maximum volume of an open-top box constructed from a sheet of cardboard." },
      { id: "m-i-2", title: "Integral Calculus: Accumulation & Fundamental Theorem", duration: "12 hours", description: "Riemann sums, definite and indefinite integrals, substitution method, and integration by parts.", keyTakeaways: ["Fundamental Theorem of Calculus connection", "U-substitution technique", "Area between curves"], exercise: "Compute volume of revolution using the disk/washer method." },
      { id: "m-i-3", title: "Vectors & Introductory Linear Algebra", duration: "8 hours", description: "Vector dot products, cross products, matrices as linear transformations, determinants, and Gaussian elimination.", keyTakeaways: ["Geometric meaning of matrix multiplication", "Determinant as scaling factor", "Solving Ax = b"], exercise: "Calculate 3x3 matrix inverse and explain what happens when determinant is 0." }
    ],
    "advanced": [
      { id: "m-a-1", title: "Multivariable Calculus: Gradients, Jacobians & Flux", duration: "14 hours", description: "Partial derivatives, gradient vectors, directional derivatives, multiple integrals, and Green's/Stokes' theorems.", keyTakeaways: ["Gradient vector points toward steepest ascent", "Jacobian determinant in coordinate changes", "Surface flux integrals"], exercise: "Calculate the gradient and Hessian of a Rosenbrock banana function." },
      { id: "m-a-2", title: "Eigenvalues, Eigenvectors & Spectral Decomposition", duration: "12 hours", description: "Eigenspaces, diagonalization, singular value decomposition (SVD), and principal component analysis foundations.", keyTakeaways: ["Characteristic equation det(A - λI) = 0", "Orthogonal diagonalization of symmetric matrices", "Low-rank matrix approximation"], exercise: "Compute SVD for a 3x2 matrix by hand and verify with Python numpy." }
    ]
  },
  "machine-learning": {
    "beginner": [
      { id: "ml-b-1", title: "Python for Data Science (NumPy & Pandas)", duration: "5 hours", description: "Vectorized arrays, broadcasting, DataFrame filtering, data cleaning, and feature manipulation.", keyTakeaways: ["NumPy slicing and broadcasting", "Pandas groupby, merge, and pivot", "Handling missing data (NaN)"], exercise: "Load the Titanic or Iris dataset and perform exploratory data analysis with statistics." },
      { id: "ml-b-2", title: "Linear Regression & Gradient Descent", duration: "6 hours", description: "Cost functions (MSE), learning rates, batch vs stochastic gradient descent, and evaluating with R².", keyTakeaways: ["Hypothesis function y = wx + b", "Derivation of MSE gradient", "Impact of feature scaling / normalization"], exercise: "Implement gradient descent from scratch in pure NumPy without scikit-learn." },
      { id: "ml-b-3", title: "Classification: Logistic Regression & Decision Trees", duration: "7 hours", description: "Sigmoid activation, binary cross-entropy, decision boundary, Gini impurity, and overfitting prevention.", keyTakeaways: ["Classification metrics: Precision, Recall, F1, ROC-AUC", "Entropy vs Gini index in trees", "Tree pruning and depth limits"], exercise: "Train a Random Forest classifier on Breast Cancer dataset; plot confusion matrix." }
    ],
    "intermediate": [
      { id: "ml-i-1", title: "Neural Networks & Backpropagation from Scratch", duration: "10 hours", description: "Perceptrons, multi-layer feedforward networks, activation functions (ReLU, Softmax), chain rule backprop.", keyTakeaways: ["Matrix formulation of forward pass", "Backpropagation error gradients dL/dW", "Vanishing and exploding gradients"], exercise: "Build a 2-layer neural network from scratch in NumPy to classify MNIST handwritten digits." },
      { id: "ml-i-2", title: "Deep Learning with PyTorch", duration: "12 hours", description: "PyTorch tensors, autograd, nn.Module, custom Dataset/DataLoader, loss functions, Adam optimizer.", keyTakeaways: ["Tensors vs NumPy arrays on GPU", "Optimizer step & zero_grad cycle", "Model checkpoints and validation loops"], exercise: "Train a PyTorch CNN (Convolutional Neural Network) on CIFAR-10 achieving >75% test accuracy." },
      { id: "ml-i-3", title: "Model Evaluation & Hyperparameter Optimization", duration: "6 hours", description: "K-fold cross-validation, regularization (L1/L2 Lasso/Ridge), Dropout, Batch Normalization, and Optuna.", keyTakeaways: ["Bias-Variance tradeoff", "L1 induces sparsity while L2 shrinks weights", "Batch Normalization stabilizes internal covariate shift"], exercise: "Use Optuna to tune learning rate, batch size, and dropout rate on a validation set." }
    ],
    "advanced": [
      { id: "ml-a-1", title: "Transformer Architecture & Self-Attention", duration: "14 hours", description: "Scaled dot-product attention, multi-head attention, positional encodings, encoder-decoder transformers.", keyTakeaways: ["Attention(Q,K,V) = softmax(QK^T / √d_k)V", "Causal masking in decoder autoregression", "Computational complexity O(N²)"], exercise: "Code a minimal multi-head self-attention module in PyTorch with unit tests." },
      { id: "ml-a-2", title: "LLM Fine-Tuning: LoRA, QLoRA & RLHF/DPO", duration: "12 hours", description: "Parameter-efficient fine-tuning (PEFT), low-rank adaptation, quantization (4-bit/8-bit), Direct Preference Optimization.", keyTakeaways: ["LoRA decomposition: W + BA", "Memory savings with bitsandbytes", "Preference datasets for alignment"], exercise: "Fine-tune an open-source LLM (e.g. Llama 3 8B or Mistral) on custom domain Q&A with PEFT/LoRA." }
    ]
  },
  "web-development": {
    "beginner": [
      { id: "w-b-1", title: "HTML5 Semantic Structure & Modern CSS", duration: "5 hours", description: "Semantic markup, Flexbox, CSS Grid layout, responsive media queries, and box model.", keyTakeaways: ["Semantic tags (header, nav, main, section)", "Flexbox alignment along main & cross axes", "Mobile-first responsive design"], exercise: "Code a responsive portfolio landing page from a blank HTML/CSS file." },
      { id: "w-b-2", title: "JavaScript Fundamentals & DOM Manipulation", duration: "8 hours", description: "Variables, arrow functions, array methods (map, filter, reduce), DOM event listeners, async/await.", keyTakeaways: ["Scope: let/const vs var", "Event bubbling and delegation", "Fetch API and Promise handling"], exercise: "Build an interactive Todo application with local storage persistence." },
      { id: "w-b-3", title: "Git & Version Control Workflows", duration: "3 hours", description: "Git branches, commits, pull requests, resolving merge conflicts, and GitHub collaboration.", keyTakeaways: ["git checkout -b, commit, push", "Understanding HEAD and git diff", "Creating meaningful PRs"], exercise: "Create a GitHub repository, push code on a feature branch, and merge a PR." }
    ],
    "intermediate": [
      { id: "w-i-1", title: "React Component Architecture & State Management", duration: "10 hours", description: "JSX, props, useState, useEffect, custom hooks, and context API for shared state.", keyTakeaways: ["Declarative UI paradigm", "Component lifecycle and cleanup effects", "Lifting state up and immutable updates"], exercise: "Build a multi-page e-commerce shopping cart with React and Context API." },
      { id: "w-i-2", title: "Backend API Design with Node.js & Express", duration: "10 hours", description: "RESTful endpoints, middleware architecture, request validation, error handling, and CORS.", keyTakeaways: ["HTTP methods and standard status codes", "Express middleware chain (req, res, next)", "Structuring controllers, routes, and services"], exercise: "Create a CRUD REST API with authentication middleware and test with Postman/cURL." },
      { id: "w-i-3", title: "Database Modeling with PostgreSQL & Prisma", duration: "8 hours", description: "Relational schema design, foreign keys, indexes, migrations, and ORM queries.", keyTakeaways: ["1-to-many and many-to-many relationships", "Database normalization (3NF)", "Query performance with indexes"], exercise: "Design a relational schema for a blogging platform with users, posts, and tags." }
    ],
    "advanced": [
      { id: "w-a-1", title: "Full-Stack Next.js (App Router, Server Actions & SSR)", duration: "12 hours", description: "Server Components vs Client Components, streaming with Suspense, ISR, caching strategies.", keyTakeaways: ["Zero-bundle-size React Server Components", "Server Actions for form mutations", "Cache revalidation with revalidatePath"], exercise: "Build a production Next.js dashboard with auth, server actions, and optimistic UI updates." },
      { id: "w-a-2", title: "Performance Optimization, Security & CI/CD", duration: "10 hours", description: "Core Web Vitals, code splitting, OWASP top 10 prevention, Docker containerization, GitHub Actions.", keyTakeaways: ["LCP, CLS, and INP metrics optimization", "Preventing XSS, CSRF, and SQL Injection", "Automated test and deploy pipeline"], exercise: "Containerize a full-stack app with Docker and achieve a 95+ Google Lighthouse score." }
    ]
  },
  "spanish": {
    "beginner": [
      { id: "s-b-1", title: "Pronunciation, Alphabet & Greetings", duration: "3 hours", description: "Master Spanish vowel sounds (a, e, i, o, u), rolling 'rr', formal vs informal greetings.", keyTakeaways: ["Phonetic consistency in Spanish", "Tú vs Usted distinctions", "Essential conversational greetings"], exercise: "Practice pronouncing 20 tongue twisters (trabalenguas) focused on 'r' and 'rr'." },
      { id: "s-b-2", title: "Essential Verbs: Ser vs Estar and Present Tense", duration: "6 hours", description: "The critical distinction between permanent identity (Ser) and temporary states/locations (Estar).", keyTakeaways: ["DOCTOR acronym for Ser (Description, Origin, Time, etc.)", "PLACE acronym for Estar (Position, Location, Action, etc.)", "Regular -ar, -er, -ir present conjugation"], exercise: "Write 10 sentences contrasting Ser and Estar describing yourself and your room." },
      { id: "s-b-3", title: "Numbers, Days, Time & Basic Questions", duration: "4 hours", description: "Counting to 100, calendar dates, telling time, and question words (qué, cómo, dónde, cuándo).", keyTakeaways: ["¿Qué hora es? vs ¿A qué hora?", "Inverted punctuation (¿, ¡)", "Direct question phrasing"], exercise: "Simulate ordering food in a café and asking for the bill in Spanish." }
    ],
    "intermediate": [
      { id: "s-i-1", title: "Past Tenses: Pretérito Indefinido vs Imperfecto", duration: "10 hours", description: "Narrating past events: completed specific actions (pretérito) vs ongoing background habits (imperfecto).", keyTakeaways: ["Pretérito trigger words (ayer, anoche)", "Imperfecto for habits, age, and weather", "Irregular verbs in preterite (fui, tuve, estuve)"], exercise: "Write a 300-word story about your favorite childhood memory using both past tenses." },
      { id: "s-i-2", title: "Direct and Indirect Object Pronouns", duration: "6 hours", description: "Placement of lo, la, los, las and me, te, le, nos, les before conjugated verbs or attached to infinitives.", keyTakeaways: ["Indirect before direct pronoun order", "Converting 'le lo' to 'se lo'", "Pronoun attachment with gerunds"], exercise: "Replace nouns with double object pronouns in 15 practice sentences." }
    ],
    "advanced": [
      { id: "s-a-1", title: "The Subjunctive Mood (El Subjuntivo)", duration: "14 hours", description: "Expressing doubts, wishes, emotions, commands, and hypothetical scenarios with WEIRDO triggers.", keyTakeaways: ["Wishes, Emotions, Impersonal, Recommendations, Doubt, Ojalá", "Opposite vowel conjugation endings", "Imperfect subjunctive with conditional"], exercise: "Debate a contemporary issue using subjunctive clauses (e.g., 'Es importante que la sociedad reconozca...')." }
    ]
  },
  "tennis": {
    "beginner": [
      { id: "t-b-1", title: "Grips, Ready Stance & Court Geometry", duration: "2 hours", description: "Continental, Eastern, and Semi-Western grips; split step and athletic baseline stance.", keyTakeaways: ["Continental grip for serves/volleys", "Semi-Western for topspin forehand", "Split step timing on opponent contact"], exercise: "Practice changing between Continental and Semi-Western grips blindfolded." },
      { id: "t-b-2", title: "Forehand & Backhand Fundamentals", duration: "5 hours", description: "Unit turn, low-to-high swing path, contact point out in front, and shoulder follow-through.", keyTakeaways: ["Coiling torso with non-dominant hand", "Contacting ball at waist height", "Finishing over opposite shoulder"], exercise: "Hit 50 drop-and-hit forehands focusing on topspin shape over the net." },
      { id: "t-b-3", title: "The Serving Motion: Toss and Trophy Pose", duration: "4 hours", description: "Consistent ball toss placement, trophy pose loading, pronation, and baseline footwork.", keyTakeaways: ["Toss at 1 o'clock position (right-handers)", "Continental grip on serve", "Forearm pronation snap through contact"], exercise: "Execute 30 consecutive serves aiming for the service box target cones." }
    ],
    "intermediate": [
      { id: "t-i-1", title: "Footwork Patterns: Open Stance & Recovery Steps", duration: "6 hours", description: "Modern open stance on wide balls, crossover recovery steps, and split-step agility.", keyTakeaways: ["Loading outside leg in open stance", "Crossover vs shuffle recovery", "Approaching balls diagonally forward"], exercise: "Perform baseline spider agility drill timing 6 cone touchpoints." },
      { id: "t-i-2", title: "Net Play: Volleys, Overheads and Transition", duration: "6 hours", description: "Punch volleys with zero backswing, court positioning, and overhead smash footwork.", keyTakeaways: ["Quiet hands on volleys", "Keep racquet head above wrist", "Turn sideways for overheads"], exercise: "Rally from net to baseline executing 10 reflex volleys with a partner." }
    ],
    "advanced": [
      { id: "t-a-1", title: "Match Tactics: Constructing Points & Patterns", duration: "10 hours", description: "Percentage tennis, crosscourt battles, changing direction down the line, and recognizing short balls.", keyTakeaways: ["Wardlaw directionals rule", "Attacking opponent weaker wing", "Serve-plus-one patterns"], exercise: "Chart an entire set of your match recording unforced errors vs winners." }
    ]
  }
};

export const seedResources = {
  "chess": {
    "beginner": [
      { id: "c-r-1", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "c-b-1", title: "How To Play Chess: The Ultimate Beginner Guide", url: "https://www.youtube.com/watch?v=OCSbzArwB10", author: "GothamChess", durationOrPages: "25 min video", description: "High-energy breakdown of every piece, legal checkmate, and common beginner blunders.", whyRecommended: "Builds clean intuition for legal moves, special rules, and avoiding early blunders." },
      { id: "c-r-11", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "c-b-2", title: "All The Chess Tactics You NEED To Know", url: "https://www.youtube.com/watch?v=W1gWHIpQNVU", author: "Chess.com", durationOrPages: "16 min video", description: "Clear visual walkthrough of forks, pins, skewers, and discovered attacks.", whyRecommended: "Directly reinforces Stage 2 core tactical motif recognition." },
      { id: "c-r-12", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "c-b-2", title: "Finding Chess Tactics is Hard UNTIL You Learn These 7 Rules", url: "https://www.youtube.com/watch?v=DYlvdBxWb8Q", author: "Remote Chess Academy", durationOrPages: "7 min video", description: "Practical rules for spotting checks, captures, and threats during real games.", whyRecommended: "Gives a repeatable tactical scan checklist for beginner games." },
      { id: "c-r-2", type: "course", platform: "Lichess", difficulty: "beginner", roadmapTopicId: "c-b-1", title: "Lichess Learn Chess Basics", url: "https://lichess.org/learn", imageUrl: "https://lichess1.org/assets/logo/lichess-favicon-512.png", author: "Lichess", durationOrPages: "Interactive course", description: "Interactive board drills covering every piece movement, capture, castling, and checkmate.", whyRecommended: "Hands-on interactive practice directly reinforces Stage 1 piece mechanics." },
      { id: "c-r-13", type: "course", platform: "Chessable", difficulty: "beginner", roadmapTopicId: "c-b-3", title: "Chessable Beginner Courses & MoveTrainer", url: "https://www.chessable.com/courses/for-beginners/", imageUrl: "https://www.chessable.com/img/chessableSquarev2.png", author: "Chessable", durationOrPages: "Spaced-repetition courses", description: "Interactive spaced-repetition courses on openings, tactics, and checkmates.", whyRecommended: "Locks in opening principles and basic checkmates through active recall." },
      { id: "c-r-14", type: "course", platform: "Chess.com", difficulty: "beginner", roadmapTopicId: "c-b-3", title: "Chess.com Guided Lessons", url: "https://www.chess.com/lessons", imageUrl: "https://www.chess.com/bundles/web/images/social/share-lessons.26be89db.png", author: "Chess.com", durationOrPages: "Structured lessons", description: "Guided interactive lessons covering openings, tactics, strategy, and endgames.", whyRecommended: "Step-by-step interactive board drills aligned with Stage 1–4." },
      { id: "c-r-9", type: "tutorial", platform: "Lichess", difficulty: "beginner", roadmapTopicId: "c-b-2", title: "Lichess Tactical Practice (Forks, Pins & Skewers)", url: "https://lichess.org/practice", author: "Lichess", durationOrPages: "Guided puzzles", description: "Step-by-step tactical pattern drills organized by motif from mate-in-1 to forks and pins.", whyRecommended: "Directly trains pattern recognition for core beginner tactical motifs." },
      { id: "c-r-3", type: "article", platform: "Wikipedia", difficulty: "beginner", roadmapTopicId: "c-b-3", title: "Chess Opening Principles & Strategy", url: "https://en.wikipedia.org/wiki/Chess_opening", author: "Wikipedia Chess Reference", durationOrPages: "12 min read", description: "Clear overview of center control, piece development, king safety, and major opening families.", whyRecommended: "Concise checklist to apply before every opening at Stage 3." },
      { id: "c-r-2b", type: "book", platform: "Amazon", difficulty: "beginner", roadmapTopicId: "c-b-4", title: "Logical Chess: Move By Move", url: "https://www.amazon.com/dp/0713484640", imageUrl: "https://covers.openlibrary.org/b/isbn/0713484640-L.jpg?default=false", author: "Irving Chernev", durationOrPages: "256 pages", description: "Every single move in 33 master games explained with zero jargon for beginner learners.", whyRecommended: "Connects opening principles, tactics, and checkmating plans across full games." },
      { id: "c-r-15", type: "book", platform: "Open Library", difficulty: "beginner", roadmapTopicId: "c-b-3", title: "Chess Fundamentals", url: "https://openlibrary.org/works/OL4467962W", imageUrl: "https://covers.openlibrary.org/b/id/7313798-L.jpg", author: "José Raúl Capablanca", durationOrPages: "246 pages", description: "Timeless classic by World Champion Capablanca teaching principles, endgames, and strategy.", whyRecommended: "Teaches crystal-clear positional logic and endgame fundamentals." },
      { id: "c-r-10", type: "docs", platform: "FIDE", difficulty: "beginner", roadmapTopicId: "c-b-1", title: "FIDE Laws of Chess (Official Rules Reference)", url: "https://handbook.fide.com/chapter/E012023", author: "FIDE", durationOrPages: "Official reference", description: "Official international rules governing castling, en passant, promotion, and draw conditions.", whyRecommended: "Authoritative reference whenever special rule edge cases arise." }
    ],
    "intermediate": [
      { id: "c-r-5", type: "youtube", platform: "YouTube", difficulty: "intermediate", roadmapTopicId: "c-i-4", title: "Introduction to Pawn Endgames | Principles of Chess Endgames", url: "https://www.youtube.com/watch?v=QUqq7wSLE78", author: "Daniel Naroditsky", durationOrPages: "42 min video", description: "Grandmaster Daniel Naroditsky explains key pawn endgame principles, opposition, and outflanking.", whyRecommended: "Turns endgame pawn concepts into concrete winning plans." },
      { id: "c-r-4", type: "book", platform: "Amazon", difficulty: "intermediate", roadmapTopicId: "c-i-4", title: "Silman's Complete Endgame Course", url: "https://www.amazon.com/dp/1890085103", imageUrl: "https://covers.openlibrary.org/b/isbn/1890085103-L.jpg?default=false", author: "Jeremy Silman", durationOrPages: "530 pages", description: "Organized by player rating from 1000 to 2400; learn only the endgames you need at your level.", whyRecommended: "Teaches Lucena, Philidor, and opposition in exact rating-appropriate order." },
      { id: "c-r-16", type: "book", platform: "Open Library", difficulty: "intermediate", roadmapTopicId: "c-i-4", title: "Endgame Strategy", url: "https://openlibrary.org/works/OL9047079W", imageUrl: "https://covers.openlibrary.org/b/id/4873042-L.jpg", author: "Mikhail Shereshevsky", durationOrPages: "218 pages", description: "Classic guide to strategic thinking in the endgame and converting structural edges.", whyRecommended: "Essential bridge from tactical calculation to endgame technique." },
      { id: "c-r-6", type: "paper", platform: "Chess Programming Wiki", difficulty: "intermediate", roadmapTopicId: "c-i-1", title: "Assessing Positional Value in Chess: Shannon vs Modern Evaluation", url: "https://www.chessprogramming.org/Evaluation", author: "Chess Programming Wiki", durationOrPages: "15 min read", description: "Analytical overview of how strategic chess features are weighted in position evaluation.", whyRecommended: "Sharpens positional judgment alongside tactical calculation." }
    ],
    "advanced": [
      { id: "c-r-7", type: "book", platform: "Open Library", difficulty: "advanced", roadmapTopicId: "c-a-2", title: "Dvoretsky's Endgame Manual", url: "https://openlibrary.org/search?q=Dvoretsky+Endgame+Manual", imageUrl: "https://covers.openlibrary.org/b/id/936527-L.jpg", author: "Mark Dvoretsky", durationOrPages: "440 pages", description: "The definitive master-level reference for technical endgames and deep calculations.", whyRecommended: "Essential benchmark for converting minimal edges and complex endgames." },
      { id: "c-r-8", type: "article", platform: "TheChessWorld", difficulty: "advanced", roadmapTopicId: "c-a-1", title: "Prophylaxis: Thinking Like Anatoly Karpov", url: "https://thechessworld.com/articles/strategy-technique/prophylaxis-art-preventing-opponents-plans/", author: "TheChessWorld", durationOrPages: "12 min read", description: "In-depth guide on restricting counterplay before launching your own offensive.", whyRecommended: "Directly deepens Stage 1 positional prophylaxis and restriction." }
    ]
  },
  "guitar": {
    "beginner": [
      { id: "g-r-1", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "g-b-1", title: "Guitar Lesson 1 - Absolute Beginner? Start Here!", url: "https://www.youtube.com/watch?v=BBz-Jyr23M4", author: "Andy Guitar", durationOrPages: "16 min video", description: "Step-by-step absolute beginner guitar lesson covering hand setup, tuning, and your first open chords.", whyRecommended: "Builds proper fretting hand posture and clean open chord switches from day one." },
      { id: "g-r-8", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "g-b-4", title: "Scale for Beginners. Start Here.", url: "https://www.youtube.com/watch?v=i4zGDoRvn5o", author: "JustinGuitar", durationOrPages: "12 min video", description: "Clear introduction to playing your first minor pentatonic scale with clean alternate picking.", whyRecommended: "Directly supports Stage 4 minor pentatonic scale fundamentals." },
      { id: "g-r-9", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "g-b-2", title: "HOW TO VISUALIZE CHORDS & SCALES: A simple, step-by-step method", url: "https://www.youtube.com/watch?v=Qd8pyJ9A5W8", author: "Fret Science", durationOrPages: "8 min video", description: "Visual framework connecting chord shapes and fretboard patterns effortlessly.", whyRecommended: "Helps beginners connect open chord shapes to the wider fretboard." },
      { id: "g-r-7", type: "course", platform: "Coursera", difficulty: "beginner", roadmapTopicId: "g-b-4", title: "Guitar Scales and Chord Progressions", url: "https://www.coursera.org/learn/guitar-scales-chord-progressions", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~guitar-scales-chord-progressions/XDP~COURSE!~guitar-scales-chord-progressions.jpeg", author: "Berklee College of Music", durationOrPages: "4-week online course", description: "Structured lessons on minor pentatonic scales, major scales, and chord progressions.", whyRecommended: "Connects open chords directly to Stage 4 scale patterns." },
      { id: "g-r-10", type: "course", platform: "Coursera", difficulty: "beginner", roadmapTopicId: "g-b-1", title: "Guitar for Beginners (Berklee College of Music)", url: "https://www.coursera.org/learn/guitar", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~guitar/XDP~COURSE!~guitar.jpeg", author: "Berklee College of Music", durationOrPages: "4-week online course", description: "University-structured course covering guitar anatomy, tuning, chords, and scales.", whyRecommended: "Structured Berklee curriculum building clean foundational technique." },
      { id: "g-r-11", type: "course", platform: "Coursera", difficulty: "beginner", roadmapTopicId: "g-b-3", title: "Play Guitar Specialization", url: "https://www.coursera.org/specializations/play-guitar", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~play-guitar/XDP~SPECIALIZATION!~play-guitar.jpeg", author: "Berklee College of Music", durationOrPages: "Specialization", description: "Multi-course track covering rhythm, chord progressions, and practical performance.", whyRecommended: "Develops steady rhythm and chord transition fluency." },
      { id: "g-r-2", type: "book", platform: "Amazon", difficulty: "beginner", roadmapTopicId: "g-b-3", title: "Guitar Aerobics: A 52-Week Daily Workout", url: "https://www.amazon.com/dp/1423414357", imageUrl: "https://covers.openlibrary.org/b/isbn/1423414357-L.jpg?default=false", author: "Troy Nelson", durationOrPages: "112 pages", description: "Daily exercises covering alternate picking, string skipping, bending, and rhythm.", whyRecommended: "Provides disciplined 10-minute daily drills for strumming and picking precision." },
      { id: "g-r-12", type: "book", platform: "Open Library", difficulty: "beginner", roadmapTopicId: "g-b-2", title: "Guitar All-in-One For Dummies", url: "https://openlibrary.org/works/OL15186510W", imageUrl: "https://covers.openlibrary.org/b/id/10671842-L.jpg", author: "Jon Chappell", durationOrPages: "Reference book", description: "Comprehensive beginner-friendly reference covering chords, strumming, tabs, and styles.", whyRecommended: "Great all-around reference handbook alongside daily practice." },
      { id: "g-r-3", type: "tutorial", platform: "Ultimate Guitar", difficulty: "beginner", roadmapTopicId: "g-b-4", title: "How to Read Guitar Tablature (Tabs) in 5 Minutes", url: "https://www.ultimate-guitar.com/lessons/for_beginners/how_to_read_tabs.html", author: "Ultimate Guitar", durationOrPages: "6 min read", description: "Quick illustrated primer on symbols: h (hammer-on), p (pull-off), / (slide), and b (bend).", whyRecommended: "Unlocks reading guitar tabs and minor pentatonic scale diagrams quickly." }
    ],
    "intermediate": [
      { id: "g-r-4", type: "book", platform: "Amazon", difficulty: "intermediate", roadmapTopicId: "g-i-2", title: "The Advancing Guitarist", url: "https://www.amazon.com/dp/0881885894", imageUrl: "https://covers.openlibrary.org/b/isbn/0881885894-L.jpg?default=false", author: "Mick Goodrick", durationOrPages: "120 pages", description: "Philosophical and practical exercises on single-string scales, triads, and voice leading.", whyRecommended: "Transforms isolated chord shapes into connected fretboard knowledge." },
      { id: "g-r-13", type: "book", platform: "Open Library", difficulty: "intermediate", roadmapTopicId: "g-i-2", title: "Guitar Theory For Dummies", url: "https://openlibrary.org/works/OL19708382W", imageUrl: "https://covers.openlibrary.org/b/id/12440073-L.jpg", author: "Desi Serna", durationOrPages: "384 pages", description: "Applies intervals, triads, and scale harmony directly onto the guitar fretboard.", whyRecommended: "Demystifies fretboard intervals and chord-scale relationships." },
      { id: "g-r-5", type: "youtube", platform: "YouTube", difficulty: "intermediate", roadmapTopicId: "g-i-2", title: "How Triads TRULY Unlock The Fretboard (Ft. Ariel Posen)", url: "https://www.youtube.com/watch?v=rh6HEF5Dy2I", author: "Paul Davids", durationOrPages: "16 min video", description: "Unlock the entire neck by breaking down major and minor triads across string sets.", whyRecommended: "Visualizes triad inversions cleanly across string sets 1-2-3 and 2-3-4." }
    ],
    "advanced": [
      { id: "g-r-6", type: "book", platform: "Amazon", difficulty: "advanced", roadmapTopicId: "g-a-1", title: "Chord Chemistry", url: "https://www.amazon.com/dp/0898986966", imageUrl: "https://covers.openlibrary.org/b/isbn/0898986966-L.jpg?default=false", author: "Ted Greene", durationOrPages: "112 pages", description: "Legendary jazz harmony compendium covering voice-leading, polytonal chords, and substitutions.", whyRecommended: "Deepens harmonic vocabulary for modal improvisation and polyphonic arrangements." }
    ]
  },
  "mathematics": {
    "beginner": [
      { id: "m-r-1", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "m-b-1", title: "Algebra Basics: What Is Algebra?", url: "https://www.youtube.com/watch?v=NybHckSEQBI", author: "Math Antics", durationOrPages: "12 min video", description: "Visual and friendly introduction to algebraic variables, terms, and balance.", whyRecommended: "Clarifies equation balancing and variables before solving systems." },
      { id: "m-r-11", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "m-b-1", title: "Linear Equations - Algebra", url: "https://www.youtube.com/watch?v=Ft2_QtXAnh8", author: "The Organic Chemistry Tutor", durationOrPages: "32 min video", description: "Worked examples of solving linear equations, slopes, and coordinate graphing.", whyRecommended: "Step-by-step practice problems for Stage 1 equation solving." },
      { id: "m-r-12", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "m-b-3", title: "Intro to Matrices & Vectors", url: "https://www.youtube.com/watch?v=yRwQ7A6jVLk", author: "The Organic Chemistry Tutor", durationOrPages: "11 min video", description: "Accessible bridge from basic algebra into matrix notation and operations.", whyRecommended: "Prepares algebraic intuition for higher math." },
      { id: "m-r-7", type: "course", platform: "Khan Academy", difficulty: "beginner", roadmapTopicId: "m-b-1", title: "Algebra 1 Full Interactive Course", url: "https://www.khanacademy.org/math/algebra", imageUrl: "https://cdn.kastatic.org/images/khan-logo-dark-background-2.png", author: "Khan Academy", durationOrPages: "Self-paced course", description: "Video lessons and interactive problem sets covering linear equations, quadratics, and functions.", whyRecommended: "Provides immediate step-by-step feedback for algebra and quadratic practice." },
      { id: "m-r-13", type: "course", platform: "Coursera", difficulty: "beginner", roadmapTopicId: "m-b-2", title: "Introduction to Mathematical Thinking", url: "https://www.coursera.org/learn/mathematical-thinking", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~mathematical-thinking/XDP~COURSE!~mathematical-thinking.jpeg", author: "Stanford University", durationOrPages: "Self-paced course", description: "Learn how mathematicians analyze equations, logic, and rigorous problem solving.", whyRecommended: "Builds lasting analytical habits beyond rote memorization." },
      { id: "m-r-8", type: "tutorial", platform: "Paul's Online Math Notes", difficulty: "beginner", roadmapTopicId: "m-b-2", title: "Algebra & Quadratics Worked Notes", url: "https://tutorial.math.lamar.edu/Classes/Alg/Alg.aspx", author: "Paul Dawkins (Lamar University)", durationOrPages: "Reference notes", description: "Detailed worked examples of exponents, factoring, quadratic equations, and graphing.", whyRecommended: "Clear written walkthroughs for completing the square and factoring." },
      { id: "m-r-2", type: "book", platform: "Amazon", difficulty: "beginner", roadmapTopicId: "m-b-3", title: "Precalculus in a Nutshell", url: "https://www.amazon.com/dp/1592441300", imageUrl: "https://covers.openlibrary.org/b/isbn/1592441300-L.jpg?default=false", author: "George F. Simmons", durationOrPages: "128 pages", description: "Concise, elegant overview of geometry, algebra, and trigonometry essentials.", whyRecommended: "Bridges algebra directly into trigonometry and the unit circle." }
    ],
    "intermediate": [
      { id: "m-r-3", type: "youtube", platform: "YouTube", difficulty: "intermediate", roadmapTopicId: "m-i-1", title: "Essence of Calculus (Full Series)", url: "https://www.youtube.com/watch?v=WUvTyaaNkzM&list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr", author: "3Blue1Brown", durationOrPages: "12 part playlist", description: "Iconic visual geometric intuitions behind derivatives, integrals, and chain rule.", whyRecommended: "Builds deep geometric intuition for limits, derivatives, and integration." },
      { id: "m-r-14", type: "youtube", platform: "YouTube", difficulty: "intermediate", roadmapTopicId: "m-i-1", title: "Understand Calculus in 35 Minutes", url: "https://www.youtube.com/watch?v=WsQQvHm4lSw", author: "The Organic Chemistry Tutor", durationOrPages: "36 min video", description: "Fast, problem-focused overview of limits, derivatives, and integration rules.", whyRecommended: "Great formula and example refresher for differential and integral calculus." },
      { id: "m-r-9", type: "course", platform: "MIT Open Learning", difficulty: "intermediate", roadmapTopicId: "m-i-2", title: "Calculus 1A: Differentiation", url: "https://openlearninglibrary.mit.edu/courses/course-v1:MITx+18.01.1x+2T2019/about", imageUrl: "https://openlearninglibrary.mit.edu/asset-v1:MITx+18.01.1x+2T2019+type@asset+block@course_image.jpg", author: "MIT Open Learning", durationOrPages: "Self-paced course", description: "MIT calculus sequence covering limits, derivatives, and applications.", whyRecommended: "Pairs visual intuition with MIT problem sets and worked solutions." },
      { id: "m-r-15", type: "course", platform: "Coursera", difficulty: "intermediate", roadmapTopicId: "m-i-3", title: "Mathematics for Machine Learning Specialization", url: "https://www.coursera.org/specializations/mathematics-machine-learning", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~mathematics-machine-learning/XDP~SPECIALIZATION!~mathematics-machine-learning.jpeg", author: "Imperial College London", durationOrPages: "3-course specialization", description: "Applied linear algebra, multivariable calculus, and PCA taught visually.", whyRecommended: "Connects vectors, matrices, and calculus directly to modern applications." },
      { id: "m-r-4", type: "book", platform: "Amazon", difficulty: "intermediate", roadmapTopicId: "m-i-1", title: "Calculus Made Easy", url: "https://www.amazon.com/dp/0312185480", imageUrl: "https://covers.openlibrary.org/b/isbn/0312185480-L.jpg?default=false", author: "Silvanus P. Thompson & Martin Gardner", durationOrPages: "330 pages", description: "Classic, approachable masterclass demystifying differential and integral calculus.", whyRecommended: "Breaks down derivatives and integrals in plain, intuitive language." },
      { id: "m-r-16", type: "book", platform: "Open Library", difficulty: "intermediate", roadmapTopicId: "m-i-2", title: "Calculus: Early Transcendentals", url: "https://openlibrary.org/works/OL7950355W", imageUrl: "https://covers.openlibrary.org/b/id/4664805-L.jpg", author: "James Stewart", durationOrPages: "1100+ pages", description: "Definitive university calculus textbook packed with exercises and visual proofs.", whyRecommended: "Comprehensive problem bank for mastering differentiation and integration." }
    ],
    "advanced": [
      { id: "m-r-5", type: "youtube", platform: "YouTube", difficulty: "advanced", roadmapTopicId: "m-a-2", title: "Essence of Linear Algebra", url: "https://www.youtube.com/watch?v=fNk_zzaMoSs&list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab", author: "3Blue1Brown", durationOrPages: "16 part playlist", description: "Visual animations of vector spaces, linear transformations, matrices, and eigenvectors.", whyRecommended: "Makes eigenvalues, eigenvectors, and linear transformations visually unforgettable." },
      { id: "m-r-6", type: "course", platform: "MIT OpenCourseWare", difficulty: "advanced", roadmapTopicId: "m-a-2", title: "18.06 Linear Algebra (MIT OpenCourseWare)", url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/", imageUrl: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/862a5bbedf159572528b0f0766d1e611_18-06s10.jpg", author: "Prof. Gilbert Strang (MIT)", durationOrPages: "Full lectures & notes", description: "Foundational MIT open course lectures and notes on fundamental subspaces and SVD.", whyRecommended: "Gold-standard university curriculum on eigenspaces and spectral decomposition." },
      { id: "m-r-17", type: "book", platform: "Open Library", difficulty: "advanced", roadmapTopicId: "m-a-2", title: "Linear Algebra", url: "https://openlibrary.org/works/OL5843663W", imageUrl: "https://covers.openlibrary.org/b/id/4674120-L.jpg", author: "Eric Carlen", durationOrPages: "Reference textbook", description: "Rigorous treatment of vector spaces, eigenvalues, orthogonality, and spectral theorems.", whyRecommended: "Solid theoretical textbook for Stage 2 spectral decomposition." },
      { id: "m-r-10", type: "docs", platform: "Wolfram MathWorld", difficulty: "advanced", roadmapTopicId: "m-a-1", title: "Vector Calculus & Gradient Reference", url: "https://mathworld.wolfram.com/Gradient.html", author: "Wolfram MathWorld", durationOrPages: "Technical reference", description: "Formal definitions, identities, and theorems for gradients, Jacobians, and vector fields.", whyRecommended: "Precise mathematical reference for multivariable calculus proofs and identities." }
    ]
  },
  "machine-learning": {
    "beginner": [
      { id: "ml-r-1", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "ml-b-1", title: "Machine Learning | What Is Machine Learning?", url: "https://www.youtube.com/watch?v=ukzFI9rgwfU", author: "Simplilearn", durationOrPages: "8 min video", description: "Clear visual breakdown of supervised, unsupervised, and reinforcement learning.", whyRecommended: "Quick big-picture map of ML paradigms before diving into code." },
      { id: "ml-r-14", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "ml-b-2", title: "PyTorch for Deep Learning & Machine Learning – Full Course", url: "https://www.youtube.com/watch?v=V_xro1bcAuA", author: "freeCodeCamp.org", durationOrPages: "25 hour course", description: "Comprehensive hands-on tensor, gradient, and ML workflow walkthrough in Python.", whyRecommended: "Practical end-to-end coding foundation in Python ML tooling." },
      { id: "ml-r-7", type: "docs", platform: "NumPy Docs", difficulty: "beginner", roadmapTopicId: "ml-b-1", title: "NumPy: The Absolute Basics for Beginners", url: "https://numpy.org/doc/stable/user/absolute_beginners.html", author: "NumPy Contributors", durationOrPages: "Official guide", description: "Official walkthrough of array creation, indexing, slicing, and broadcasting.", whyRecommended: "Essential official documentation for Stage 1 vectorized NumPy workflows." },
      { id: "ml-r-8", type: "docs", platform: "Pandas Docs", difficulty: "beginner", roadmapTopicId: "ml-b-1", title: "Pandas Getting Started Tutorials", url: "https://pandas.pydata.org/docs/getting_started/intro_tutorials/", author: "Pandas Contributors", durationOrPages: "Official tutorials", description: "Official interactive tutorials covering DataFrames, filtering, groupby, and cleaning.", whyRecommended: "Directly supports exploratory data analysis and handling missing values." },
      { id: "ml-r-9", type: "course", platform: "Coursera", difficulty: "beginner", roadmapTopicId: "ml-b-2", title: "Machine Learning Specialization", url: "https://www.coursera.org/specializations/machine-learning-introduction", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~machine-learning-introduction/XDP~SPECIALIZATION!~machine-learning-introduction.jpeg", author: "Andrew Ng (DeepLearning.AI)", durationOrPages: "3-course specialization", description: "Industry-renowned introduction to linear regression, gradient descent, and classification.", whyRecommended: "Builds rock-solid intuition for cost functions, gradient descent, and logistic regression." },
      { id: "ml-r-15", type: "course", platform: "Google Developers", difficulty: "beginner", roadmapTopicId: "ml-b-2", title: "Google Machine Learning Crash Course", url: "https://developers.google.com/machine-learning/crash-course", imageUrl: "https://developers.google.com/static/site-assets/images/home/developers-landing-social-media.png", author: "Google ML Education", durationOrPages: "Interactive course", description: "Free interactive course with visualizations on loss, gradient descent, and classification.", whyRecommended: "Visual interactive playgrounds for gradient descent and model evaluation." },
      { id: "ml-r-10", type: "docs", platform: "Scikit-Learn Docs", difficulty: "beginner", roadmapTopicId: "ml-b-3", title: "Scikit-Learn Supervised Learning User Guide", url: "https://scikit-learn.org/stable/supervised_learning.html", author: "Scikit-Learn", durationOrPages: "Official docs", description: "Authoritative documentation with code snippets for regression, trees, and model metrics.", whyRecommended: "Best reference for implementing and evaluating classifiers properly." },
      { id: "ml-r-2", type: "book", platform: "Amazon", difficulty: "beginner", roadmapTopicId: "ml-b-2", title: "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow", url: "https://www.amazon.com/dp/1098125975", imageUrl: "https://covers.openlibrary.org/b/isbn/1098125975-L.jpg?default=false", author: "Aurélien Géron", durationOrPages: "850 pages", description: "The industry standard practical guide with runnable code and real-world pipelines.", whyRecommended: "Bridges foundational ML theory with clean, production-ready Python workflows." },
      { id: "ml-r-16", type: "book", platform: "Open Library", difficulty: "beginner", roadmapTopicId: "ml-b-3", title: "Python Machine Learning", url: "https://openlibrary.org/works/OL19667740W", imageUrl: "https://covers.openlibrary.org/b/id/10144350-L.jpg", author: "Sebastian Raschka", durationOrPages: "450+ pages", description: "Clear code-first guide to Scikit-Learn classifiers, feature engineering, and evaluation.", whyRecommended: "Excellent practical companion for Stage 3 classification & tuning." }
    ],
    "intermediate": [
      { id: "ml-r-3", type: "youtube", platform: "YouTube", difficulty: "intermediate", roadmapTopicId: "ml-i-1", title: "Neural Networks: Deep Learning by 3Blue1Brown", url: "https://www.youtube.com/watch?v=aircAruvnKk&list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi", author: "3Blue1Brown", durationOrPages: "4 part playlist", description: "Visual breakdown of multilayer perceptrons, gradient descent, and backprop calculus.", whyRecommended: "Makes backpropagation gradients and matrix operations intuitive." },
      { id: "ml-r-11", type: "tutorial", platform: "PyTorch Docs", difficulty: "intermediate", roadmapTopicId: "ml-i-2", title: "Learn the Basics — Official PyTorch Tutorials", url: "https://pytorch.org/tutorials/beginner/basics/intro.html", author: "PyTorch Team", durationOrPages: "Official tutorial", description: "Official step-by-step guide to tensors, Datasets, nn.Module, autograd, and training loops.", whyRecommended: "Official hands-on foundation for Stage 2 Deep Learning with PyTorch." },
      { id: "ml-r-12", type: "course", platform: "fast.ai", difficulty: "intermediate", roadmapTopicId: "ml-i-3", title: "Practical Deep Learning for Coders", url: "https://course.fast.ai/", imageUrl: "https://course.fast.ai/www/social.png", author: "Jeremy Howard", durationOrPages: "Free video course", description: "Code-first deep learning course covering CNNs, regularization, and validation strategies.", whyRecommended: "Sharpens practical model evaluation and hyperparameter tuning skills." },
      { id: "ml-r-17", type: "course", platform: "Coursera", difficulty: "intermediate", roadmapTopicId: "ml-i-1", title: "Deep Learning Specialization", url: "https://www.coursera.org/specializations/deep-learning", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~deep-learning/XDP~SPECIALIZATION!~deep-learning.jpeg", author: "DeepLearning.AI", durationOrPages: "5-course specialization", description: "Comprehensive training on neural networks, optimization, CNNs, and sequence models.", whyRecommended: "Industry benchmark curriculum for backpropagation and deep architectures." },
      { id: "ml-r-4", type: "book", platform: "MIT Press (Free Online)", difficulty: "intermediate", roadmapTopicId: "ml-i-1", title: "Deep Learning (Adaptive Computation and Machine Learning)", url: "https://www.deeplearningbook.org/", imageUrl: "https://covers.openlibrary.org/b/id/8086288-L.jpg", author: "Ian Goodfellow, Yoshua Bengio, Aaron Courville", durationOrPages: "800 pages", description: "The authoritative textbook on modern neural architectures and optimization.", whyRecommended: "Rigorous theoretical grounding for neural networks and regularization." }
    ],
    "advanced": [
      { id: "ml-r-5", type: "paper", platform: "arXiv", difficulty: "advanced", roadmapTopicId: "ml-a-1", title: "Attention Is All You Need (Original Transformer Paper)", url: "https://arxiv.org/abs/1706.03762", author: "Vaswani et al. (Google Brain & Research)", durationOrPages: "15 pages", description: "The seminal paper introducing self-attention mechanisms that power all modern LLMs.", whyRecommended: "Primary source for scaled dot-product attention and multi-head architecture." },
      { id: "ml-r-6", type: "youtube", platform: "YouTube", difficulty: "advanced", roadmapTopicId: "ml-a-1", title: "Let's build GPT: from scratch, in code, spelled out", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY", author: "Andrej Karpathy", durationOrPages: "2 hours video", description: "Build a character-level generative transformer in PyTorch step-by-step from zero.", whyRecommended: "Best line-by-line code walkthrough of causal self-attention in PyTorch." },
      { id: "ml-r-13", type: "docs", platform: "Hugging Face", difficulty: "advanced", roadmapTopicId: "ml-a-2", title: "Hugging Face PEFT Documentation (LoRA & QLoRA)", url: "https://huggingface.co/docs/peft/index", author: "Hugging Face", durationOrPages: "Official docs", description: "Official documentation for parameter-efficient fine-tuning with LoRA and quantized models.", whyRecommended: "Authoritative implementation guide for Stage 2 LLM fine-tuning." }
    ]
  },
  "web-development": {
    "beginner": [
      { id: "w-r-1", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "w-b-1", title: "Learn HTML5 and CSS3 From Scratch - Full Course", url: "https://www.youtube.com/watch?v=mU6anWqZJcc", author: "freeCodeCamp.org", durationOrPages: "11 hours video", description: "Comprehensive, zero-prior-knowledge walkthrough of modern HTML and CSS layout.", whyRecommended: "Great structured video walkthrough for semantic HTML, Flexbox, and Grid." },
      { id: "w-r-12", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "w-b-2", title: "What is Node.js? JavaScript Back-End Tutorial", url: "https://www.youtube.com/watch?v=P-fDVxjSXEw", author: "Coding2GO", durationOrPages: "8 min video", description: "Clear breakdown of how JavaScript runs outside the browser on Node.js servers.", whyRecommended: "Connects browser JavaScript directly into full-stack backend execution." },
      { id: "w-r-6", type: "docs", platform: "MDN Web Docs", difficulty: "beginner", roadmapTopicId: "w-b-1", title: "MDN Learn Web Development: HTML & CSS", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development", author: "Mozilla (MDN)", durationOrPages: "Official curriculum", description: "Canonical web standards curriculum covering semantic HTML, CSS layout, and responsive design.", whyRecommended: "Industry-standard official web documentation for HTML, CSS, and JavaScript." },
      { id: "w-r-7", type: "course", platform: "freeCodeCamp", difficulty: "beginner", roadmapTopicId: "w-b-2", title: "JavaScript Algorithms and Data Structures", url: "https://www.freecodecamp.org/learn/", imageUrl: "https://cdn.freecodecamp.org/platform/universal/fcc_meta_1920X1080-indigo.png", author: "freeCodeCamp", durationOrPages: "Interactive curriculum", description: "Interactive browser coding challenges covering JS fundamentals, arrays, and async code.", whyRecommended: "Builds hands-on muscle memory for Stage 2 JavaScript fundamentals." },
      { id: "w-r-13", type: "course", platform: "The Odin Project", difficulty: "beginner", roadmapTopicId: "w-b-1", title: "The Odin Project: Full Stack Foundations", url: "https://www.theodinproject.com/", imageUrl: "https://www.theodinproject.com/assets/og-logo-2bdf3a30.png", author: "The Odin Project", durationOrPages: "Project-based curriculum", description: "Open-source full-stack curriculum teaching Git, HTML, CSS, JavaScript, and React.", whyRecommended: "Builds real portfolio projects with authentic local Git & VS Code workflows." },
      { id: "w-r-14", type: "course", platform: "Coursera", difficulty: "beginner", roadmapTopicId: "w-b-2", title: "Meta Front-End Developer Professional Certificate", url: "https://www.coursera.org/professional-certificates/meta-front-end-developer", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~meta-front-end-developer/XDP~SPECIALIZATION!~meta-front-end-developer.jpeg", author: "Meta", durationOrPages: "9-course certificate", description: "Structured program covering HTML, CSS, JavaScript, Git, and React UI development.", whyRecommended: "Industry-backed step-by-step track from web basics through React." },
      { id: "w-r-2", type: "book", platform: "Free Online Book", difficulty: "beginner", roadmapTopicId: "w-b-2", title: "Eloquent JavaScript (4th Edition)", url: "https://eloquentjavascript.net/", imageUrl: "https://eloquentjavascript.net/img/cover.jpg", author: "Marijn Haverbeke", durationOrPages: "472 pages (Free online)", description: "Deep, elegant journey into modern JavaScript, functional programming, and web APIs.", whyRecommended: "Sharpens mental models around functions, closures, DOM, and async programming." },
      { id: "w-r-8", type: "book", platform: "Git Docs", difficulty: "beginner", roadmapTopicId: "w-b-3", title: "Pro Git Book (Official Git Documentation)", url: "https://git-scm.com/book/en/v2", imageUrl: "https://git-scm.com/images/progit2.png", author: "Scott Chacon & Ben Straub", durationOrPages: "Official book", description: "Complete official reference on branching, merging, pull requests, and Git internals.", whyRecommended: "Definitive reference for mastering Stage 3 Git and version control workflows." }
    ],
    "intermediate": [
      { id: "w-r-3", type: "youtube", platform: "YouTube", difficulty: "intermediate", roadmapTopicId: "w-i-1", title: "React Course - Beginner's Tutorial for React JavaScript Library", url: "https://www.youtube.com/watch?v=bMknfKXIFA8", author: "freeCodeCamp.org", durationOrPages: "11 hours course", description: "Building modern declarative components, state, hooks, and clean UI state.", whyRecommended: "Practical project-based coverage of React components, props, and hooks." },
      { id: "w-r-15", type: "youtube", platform: "YouTube", difficulty: "intermediate", roadmapTopicId: "w-i-1", title: "React JS Explained In 10 Minutes", url: "https://www.youtube.com/watch?v=s2skans2dP4", author: "Dennis Ivy", durationOrPages: "10 min video", description: "Fast conceptual overview of JSX, components, props, and state.", whyRecommended: "Crisp 10-minute mental model before building React applications." },
      { id: "w-r-16", type: "youtube", platform: "YouTube", difficulty: "intermediate", roadmapTopicId: "w-i-2", title: "Node.js Ultimate Beginner's Guide in 7 Easy Steps", url: "https://www.youtube.com/watch?v=ENrzD9HAZK4", author: "Fireship", durationOrPages: "16 min video", description: "Practical walkthrough of Node runtime, modules, async events, and Express servers.", whyRecommended: "Covers Stage 2 backend runtime fundamentals concisely." },
      { id: "w-r-9", type: "docs", platform: "React Docs", difficulty: "intermediate", roadmapTopicId: "w-i-1", title: "React Official Documentation: Learn React", url: "https://react.dev/learn", author: "React Team", durationOrPages: "Official docs", description: "Modern hook-first official React guide covering state, effects, and architecture.", whyRecommended: "Authoritative reference for avoiding state mutation and structuring hooks cleanly." },
      { id: "w-r-10", type: "tutorial", platform: "Node.js Docs", difficulty: "intermediate", roadmapTopicId: "w-i-2", title: "Node.js Official Learn Guides", url: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs", author: "Node.js Foundation", durationOrPages: "Official guides", description: "Official tutorials on Node.js runtime, async I/O, HTTP servers, and REST APIs.", whyRecommended: "Clean foundational backend documentation for Stage 2 Express & Node APIs." },
      { id: "w-r-17", type: "course", platform: "edX", difficulty: "intermediate", roadmapTopicId: "w-i-2", title: "CS50's Web Programming with Python and JavaScript", url: "https://www.edx.org/learn/web-development/harvard-university-cs50-s-web-programming-with-python-and-javascript", imageUrl: "https://prod-discovery.edx-cdn.org/organization/logos/44022f13-20df-4666-9111-cede3e5dc5b6-2cc39992c67a.png", author: "HarvardX", durationOrPages: "12-week university course", description: "Deep dive into APIs, databases, scalability, security, and interactive UIs.", whyRecommended: "University-grade full-stack architecture and testing projects." },
      { id: "w-r-18", type: "book", platform: "Open Library", difficulty: "intermediate", roadmapTopicId: "w-i-1", title: "Learning React: Functional Web Development with React and Redux", url: "https://openlibrary.org/works/OL19543158W", imageUrl: "https://covers.openlibrary.org/b/id/8509332-L.jpg", author: "Alex Banks & Eve Porcello", durationOrPages: "350 pages", description: "Practical guide to functional React components, hooks, and state management.", whyRecommended: "Reinforces Stage 1 React architecture and immutable state patterns." },
      { id: "w-r-4", type: "article", platform: "ModernCSS.dev", difficulty: "intermediate", roadmapTopicId: "w-i-1", title: "Modern CSS Solutions for Old CSS Problems", url: "https://moderncss.dev/", author: "Stephanie Eckles", durationOrPages: "Practical series", description: "Grid, flexbox, clamp(), and container queries implemented cleanly.", whyRecommended: "Helps build responsive, maintainable layouts inside React components." }
    ],
    "advanced": [
      { id: "w-r-11", type: "docs", platform: "Next.js Docs", difficulty: "advanced", roadmapTopicId: "w-a-1", title: "Next.js App Router Official Documentation", url: "https://nextjs.org/docs", author: "Vercel / Next.js", durationOrPages: "Official docs", description: "Official guide to Server Components, Server Actions, caching, and streaming SSR.", whyRecommended: "Primary source for Stage 1 App Router architecture and caching." },
      { id: "w-r-5", type: "book", platform: "Amazon", difficulty: "advanced", roadmapTopicId: "w-a-2", title: "Designing Data-Intensive Applications", url: "https://www.amazon.com/dp/1449373321", imageUrl: "https://covers.openlibrary.org/b/isbn/1449373321-L.jpg?default=false", author: "Martin Kleppmann", durationOrPages: "616 pages", description: "The master reference on distributed systems, replication, partitioning, and consistency.", whyRecommended: "Elevates system design, database reliability, and backend scaling intuition." }
    ]
  },
  "spanish": {
    "beginner": [
      { id: "s-r-1", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "s-b-1", title: "Learn Spanish in 3 Hours - ALL the Spanish Basics You Need", url: "https://www.youtube.com/watch?v=K6OXfhvonwg", author: "SpanishPod101", durationOrPages: "3 hours video", description: "Essential vocabulary, everyday phrases, pronunciation, and dialogue practice.", whyRecommended: "Builds listening comfort and pronunciation early in Stage 1." },
      { id: "s-r-6", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "s-b-1", title: "Learn Spanish in 35 minutes: 100+ everyday Spanish sentences", url: "https://www.youtube.com/watch?v=6_5FnCLLYoA", author: "Butterfly Spanish", durationOrPages: "35 min video", description: "Practical everyday spoken sentences with clear pronunciation and context.", whyRecommended: "Great daily listening and speaking drill for greetings and core questions." },
      { id: "s-r-7", type: "course", platform: "Coursera", difficulty: "beginner", roadmapTopicId: "s-b-1", title: "Basic Spanish 1: Getting Started", url: "https://www.coursera.org/learn/basic-spanish-1-getting-started", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~basic-spanish-1-getting-started/XDP~COURSE!~basic-spanish-1-getting-started.jpeg", author: "Universitat Politècnica de València", durationOrPages: "Online course", description: "Beginner course covering pronunciation, greetings, numbers, and basic grammar.", whyRecommended: "Structured academic pacing aligned with Stage 1–3." },
      { id: "s-r-8", type: "course", platform: "Coursera", difficulty: "beginner", roadmapTopicId: "s-b-2", title: "Learn Spanish Specialization", url: "https://www.coursera.org/specializations/learn-spanish", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~SPECIALIZATION!~learn-spanish/XDP~SPECIALIZATION!~learn-spanish.jpeg", author: "UC Davis", durationOrPages: "Specialization", description: "Comprehensive track taking learners from basic conversation to intermediate grammar.", whyRecommended: "Builds consistent speaking, listening, and grammar habits." },
      { id: "s-r-9", type: "course", platform: "Coursera", difficulty: "beginner", roadmapTopicId: "s-b-3", title: "Español para Principiantes (Beginner Spanish)", url: "https://www.coursera.org/learn/espanol-principiante", imageUrl: "https://s3.amazonaws.com/coursera_assets/meta_images/generated/XDP/XDP~COURSE!~espanol-principiante/XDP~COURSE!~espanol-principiante.jpeg", author: "Coursera Partner University", durationOrPages: "Online course", description: "Structured course covering everyday vocabulary, numbers, time, and present tense.", whyRecommended: "Offers structured vocabulary and conversational drills." },
      { id: "s-r-5", type: "tutorial", platform: "SpanishDict", difficulty: "beginner", roadmapTopicId: "s-b-2", title: "Ser vs. Estar Complete Grammar Guide", url: "https://www.spanishdict.com/guide/ser-vs-estar", author: "SpanishDict", durationOrPages: "Interactive guide", description: "Clear comparison tables, DOCTOR vs PLACE rules, and quizzes for Ser and Estar.", whyRecommended: "Directly targets the trickiest Stage 2 beginner grammar distinction." },
      { id: "s-r-2", type: "book", platform: "Open Library", difficulty: "beginner", roadmapTopicId: "s-b-3", title: "Madrigal's Magic Key to Spanish", url: "https://openlibrary.org/works/OL3489140W", imageUrl: "https://covers.openlibrary.org/b/id/6608655-L.jpg", author: "Margarita Madrigal", durationOrPages: "496 pages", description: "Innovative method converting English cognates directly into fluent Spanish.", whyRecommended: "Accelerates practical vocabulary and sentence construction." },
      { id: "s-r-10", type: "book", platform: "Open Library", difficulty: "beginner", roadmapTopicId: "s-b-2", title: "English Grammar for Students of Spanish", url: "https://openlibrary.org/works/OL1812674W", imageUrl: "https://covers.openlibrary.org/b/id/3828669-L.jpg", author: "Emily Spinelli", durationOrPages: "200 pages", description: "Explains Spanish verb tenses, pronouns, and ser/estar by comparing with English.", whyRecommended: "Clarifies tricky grammar terminology for Stage 2 learners." }
    ],
    "intermediate": [
      { id: "s-r-3", type: "youtube", platform: "YouTube", difficulty: "intermediate", roadmapTopicId: "s-i-1", title: "Learn Spanish Tenses: IMPERFECTO –complete class–", url: "https://www.youtube.com/watch?v=NSA0oXIL01M", author: "Butterfly Spanish", durationOrPages: "32 min video", description: "Crystal-clear breakdown of when and how to use the Spanish imperfect past tense.", whyRecommended: "Solves past-tense usage with natural spoken examples." },
      { id: "s-r-11", type: "book", platform: "Open Library", difficulty: "intermediate", roadmapTopicId: "s-i-1", title: "Complete Spanish Grammar", url: "https://openlibrary.org/works/OL20047734W", imageUrl: "https://covers.openlibrary.org/b/id/12695618-L.jpg", author: "Gilda Nissenberg", durationOrPages: "368 pages", description: "Comprehensive workbook covering preterite vs imperfect, object pronouns, and usage drills.", whyRecommended: "Targeted written exercises for Stage 1–2 intermediate grammar." }
    ],
    "advanced": [
      { id: "s-r-4", type: "tutorial", platform: "SpanishDict", difficulty: "advanced", roadmapTopicId: "s-a-1", title: "Complete Guide to the Spanish Subjunctive", url: "https://www.spanishdict.com/guide/spanish-subjunctive", author: "SpanishDict", durationOrPages: "Interactive guide", description: "Targeted explanations and exercises mastering WEIRDO subjunctive triggers and clauses.", whyRecommended: "Provides focused drills for WEIRDO triggers and complex clauses." }
    ]
  },
  "tennis": {
    "beginner": [
      { id: "t-r-1", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "t-b-2", title: "Amazing Tennis Forehand in 5 Steps", url: "https://www.youtube.com/watch?v=8V_KWh1Uoeo", author: "Top Tennis Training", durationOrPages: "12 min video", description: "Unit turn, grip, contact point, and follow-through explained step-by-step.", whyRecommended: "Visualizes unit turn and contact point mechanics for clean topspin." },
      { id: "t-r-4", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "t-b-2", title: "Seven keys to improve your footwork | TENNIS MASTERCLASS", url: "https://www.youtube.com/watch?v=BoXkdu9ozJM", author: "Patrick Mouratoglou", durationOrPages: "27 min video", description: "Masterclass on split-step timing, balance, and recovery movement.", whyRecommended: "Builds athletic split-step and court movement foundations." },
      { id: "t-r-5", type: "youtube", platform: "YouTube", difficulty: "beginner", roadmapTopicId: "t-b-2", title: "At Home Forehand Footwork Drills (Tennis Movement Explained)", url: "https://www.youtube.com/watch?v=S1fKtQoeBmM", author: "2MinuteTennis", durationOrPages: "10 min video", description: "Simple drills you can practice anywhere to sharpen footwork and balance.", whyRecommended: "Easy off-court drills for reinforcing Stage 1–2 footwork." },
      { id: "t-r-6", type: "course", platform: "Top Tennis Training", difficulty: "beginner", roadmapTopicId: "t-b-1", title: "Top Tennis Training Online Academy", url: "https://www.top-tennis-training.com/", imageUrl: "https://www.top-tennis-training.com/wp-content/uploads/2023/10/Game-Changer-4-1.png", author: "Top Tennis Training", durationOrPages: "Structured video courses", description: "Step-by-step coaching library on grips, serves, forehands, and footwork drills.", whyRecommended: "Structured progressive modules from beginner grips to serve mechanics." },
      { id: "t-r-7", type: "course", platform: "Essential Tennis", difficulty: "beginner", roadmapTopicId: "t-b-2", title: "Essential Tennis Stroke & Match Courses", url: "https://www.essentialtennis.com/tennis-lessons/", imageUrl: "https://www.essentialtennis.com/wp-content/uploads/2026/11/maxresdefault-86.jpg", author: "Ian Westermann", durationOrPages: "Video coaching courses", description: "Targeted video courses fixing common forehand, backhand, and serve flaws.", whyRecommended: "Practical diagnostics for cleaning up early stroke mechanics." },
      { id: "t-r-8", type: "course", platform: "USTA", difficulty: "beginner", roadmapTopicId: "t-b-1", title: "USTA Player Tips & Instructional Guides", url: "https://www.usta.com/en/home/improve/tips-and-instruction.html", imageUrl: "https://www.usta.com/content/dam/usta/Articles/article-primary/20200413_Generic-Tennis-6_A.jpg", author: "United States Tennis Association", durationOrPages: "Guided instruction", description: "Official USTA instruction covering grips, court positioning, and drills.", whyRecommended: "Trusted coaching fundamentals for Stage 1–3 progression." },
      { id: "t-r-9", type: "book", platform: "Open Library", difficulty: "beginner", roadmapTopicId: "t-b-1", title: "Vic Braden's Tennis for the Future", url: "https://openlibrary.org/works/OL1852488W", imageUrl: "https://covers.openlibrary.org/b/id/6573373-L.jpg", author: "Vic Braden", durationOrPages: "Illustrated coaching book", description: "Classic illustrated breakdown of grips, biomechanics, groundstrokes, and footwork.", whyRecommended: "Clarifies stroke biomechanics and baseline positioning." },
      { id: "t-r-3", type: "docs", platform: "ITF Tennis", difficulty: "beginner", roadmapTopicId: "t-b-1", title: "ITF Rules of Tennis (Official Guide)", url: "https://www.itftennis.com/en/about-us/governance/rules-and-regulations/", author: "International Tennis Federation", durationOrPages: "Official rules", description: "Official rules covering court dimensions, scoring, serving, and tiebreak regulations.", whyRecommended: "Authoritative rules reference for court geometry and match play." }
    ],
    "intermediate": [
      { id: "t-r-2", type: "book", platform: "Amazon", difficulty: "intermediate", roadmapTopicId: "t-i-1", title: "Winning Ugly: Mental Warfare in Tennis", url: "https://www.amazon.com/dp/067188400X", imageUrl: "https://covers.openlibrary.org/b/isbn/067188400X-L.jpg?default=false", author: "Brad Gilbert", durationOrPages: "288 pages", description: "Mastering match strategy, managing momentum, and beating higher-ranked players.", whyRecommended: "Sharpens percentage tennis and tactical adjustments mid-match." }
    ],
    "advanced": [
      { id: "t-a-3", type: "book", platform: "Amazon", difficulty: "advanced", roadmapTopicId: "t-a-1", title: "The Inner Game of Tennis", url: "https://www.amazon.com/dp/0679778314", imageUrl: "https://covers.openlibrary.org/b/isbn/0679778314-L.jpg?default=false", author: "W. Timothy Gallwey", durationOrPages: "160 pages", description: "The definitive sports psychology classic on peak performance and uninhibited focus.", whyRecommended: "Builds composure and automatic execution under match pressure." }
    ]
  }
};

export const seedQuizzes = {
  "chess": {
    "beginner": [
      {
        id: "cq-b-1",
        question: "Which of the following conditions is required to perform castling legally?",
        options: [
          "The King may castle even if it passes through a square controlled by an enemy piece.",
          "Neither the King nor the chosen Rook must have moved prior in the game.",
          "The opponent must have already castled.",
          "There must be at least one friendly piece between the King and the Rook."
        ],
        answer: 1,
        explanation: "Castling requires that neither the King nor the chosen Rook has moved, all squares between them are vacant, and the King does not start in, pass through, or land in check."
      },
      {
        id: "cq-b-2",
        question: "What is an 'en passant' capture in chess?",
        options: [
          "Capturing a piece with a Knight jumping over another piece.",
          "A special pawn capture immediately following an opponent pawn's two-square initial advance past your pawn's fifth rank.",
          "Promoting a pawn to a Queen without reaching the 8th rank.",
          "Exchanging Queens on an open file."
        ],
        answer: 1,
        explanation: "En passant can only be executed on the very next move after an enemy pawn moves two squares forward and lands horizontally adjacent to your pawn on the 5th rank."
      },
      {
        id: "cq-b-3",
        question: "What is the key difference between checkmate and stalemate?",
        options: [
          "Stalemate is a victory for Black; checkmate is a victory for White.",
          "In checkmate, the King is in check with no legal moves (loss). In stalemate, the King is NOT in check but the player has no legal moves (draw).",
          "Checkmate only occurs when all pieces are captured.",
          "Stalemate requires both players to agree."
        ],
        answer: 1,
        explanation: "Checkmate ends the game in a win for the attacking side because the King is attacked and cannot escape. Stalemate is an immediate draw because the player whose turn it is has no legal move and is not in check."
      },
      {
        id: "cq-b-4",
        question: "Why is controlling the central squares (e4, d4, e5, d5) considered a fundamental opening principle?",
        options: [
          "Because pawns in the center can promote faster.",
          "Because pieces situated in or controlling the center enjoy maximum mobility and board influence across both wings.",
          "Because the rules state you cannot attack until the center is occupied.",
          "To protect the rook from being trapped on the corners."
        ],
        answer: 1,
        explanation: "A knight in the center controls 8 squares, whereas on the rim it controls only 4. Central dominance gives your pieces rapid access to attack or defend either flank."
      },
      {
        id: "cq-b-5",
        question: "Which tactic involves attacking two or more enemy pieces simultaneously with a single piece?",
        options: ["A Skewer", "A Fork", "A Pin", "A Stalemate"],
        answer: 1,
        explanation: "A fork occurs when one piece (frequently a Knight or Pawn) attacks multiple opponent pieces at the same time, usually forcing the opponent to save only one."
      }
    ],
    "intermediate": [
      {
        id: "cq-i-1",
        question: "In rook endgames, what is the 'Philidor Defense' primarily used for?",
        options: [
          "To force a checkmate with King and single Rook.",
          "To achieve a drawing defense by keeping the defending rook on the 6th rank until the enemy pawn advances, then checking from behind.",
          "To sacrifice the rook for an unstoppable passed pawn.",
          "To double rooks on the 7th rank."
        ],
        answer: 1,
        explanation: "Philidor's drawing technique holds the 6th rank with the rook to cut off the enemy King. Once the pawn advances to the 6th rank, the rook drops to the 1st/2nd rank and delivers relentless checks from the rear."
      },
      {
        id: "cq-i-2",
        question: "What constitutes an 'outpost' for a knight in chess strategy?",
        options: [
          "Any square on the back rank behind friendly pawns.",
          "A square (typically on the 4th, 5th, or 6th rank) that cannot be attacked by enemy pawns and is defended by a friendly pawn.",
          "A square where the knight can fork the King and Queen immediately.",
          "An open corner square on a1 or h1."
        ],
        answer: 1,
        explanation: "An outpost is a hole in the opponent's pawn structure where a knight can anchor comfortably without fear of being driven away by enemy pawn pushes."
      },
      {
        id: "cq-i-3",
        question: "What is an 'absolute pin'?",
        options: [
          "A piece pinned to the Queen.",
          "A piece pinned directly in front of the King, making moving it an illegal move by the rules of chess.",
          "A pin created by a pawn against a rook.",
          "A pin that cannot be broken by counter-attacking."
        ],
        answer: 1,
        explanation: "An absolute pin shields the King. Because exposing your own King to check is an illegal move, the pinned piece cannot move off the line of pin under any circumstances."
      }
    ],
    "advanced": [
      {
        id: "cq-a-1",
        question: "What is 'Prophylaxis' in high-level chess master games?",
        options: [
          "Memorizing 20 moves deep in computer-analyzed opening databases.",
          "The strategic habit of anticipating and neutralizing opponent threats and counterplay before proceeding with your own active plans.",
          "Sacrificing a pawn to ruin the opponent's castling rights.",
          "Playing rapid moves to put the opponent into severe time trouble."
        ],
        answer: 1,
        explanation: "Championed by Nimzowitsch, Petrosian, and Karpov, prophylaxis involves asking 'What does my opponent want to do?' and extinguishing that plan proactively."
      },
      {
        id: "cq-a-2",
        question: "In complex endgames, what does 'The Principle of Two Weaknesses' dictate?",
        options: [
          "An attacker with an advantage against a stubborn defense must create a second distant weakness to overstretch the defender's resources.",
          "You must trade both of your knights for bishops.",
          "Both players must have an isolated queen's pawn to achieve parity.",
          "Never move pawns on both sides of the board simultaneously."
        ],
        answer: 0,
        explanation: "When an opponent defends one weakness effectively, creating a second weakness on the other wing forces their pieces to scramble between two fronts until their defense collapses."
      }
    ]
  },
  "guitar": {
    "beginner": [
      {
        id: "gq-b-1",
        question: "What is the standard pitch tuning of a 6-string guitar from thickest string (6) to thinnest (1)?",
        options: ["E - A - D - G - B - E", "D - A - D - G - B - E", "E - B - G - D - A - E", "C - G - C - F - A - D"],
        answer: 0,
        explanation: "Standard tuning is E2 - A2 - D3 - G3 - B3 - E4, commonly remembered with 'Eddie Ate Dynamite, Good Bye Eddie'."
      },
      {
        id: "gq-b-2",
        question: "When fretting a note to achieve a clean sound without buzz, where should your fingertip be placed?",
        options: [
          "Directly on top of the metal fret wire.",
          "Just behind the fret wire, pressing firmly with the tip of the curved finger.",
          "As far back into the previous fret as possible.",
          "Flat across three frets with a collapsed joint."
        ],
        answer: 1,
        explanation: "Positioning your fingertip directly behind the fret wire provides maximum leverage with minimum necessary finger pressure, preventing string buzz."
      },
      {
        id: "gq-b-3",
        question: "What notes comprise the A minor pentatonic scale in the 5th position?",
        options: ["A - B - C - D - E", "A - C - D - E - G", "A - C# - D - E - G#", "A - B - C# - D# - F"],
        answer: 1,
        explanation: "The minor pentatonic scale contains 5 notes: Root (A), Minor 3rd (C), 4th (D), 5th (E), and Minor 7th (G)."
      }
    ],
    "intermediate": [
      {
        id: "gq-i-1",
        question: "What makes an 'F major' barre chord difficult for beginners, and how is it anatomically resolved?",
        options: [
          "It uses 5 fingers on 6 strings.",
          "The index finger must clamp all 6 strings at the 1st fret; tilting the index slightly onto its bony side and using arm weight relieves thumb strain.",
          "It can only be played with a capo on fret 1.",
          "It requires tuning the low E string down to D."
        ],
        answer: 1,
        explanation: "Rolling the index finger slightly onto the outside edge utilizes firmer bone rather than soft fleshy finger pads, giving a cleaner clamp with far less gripping tension."
      },
      {
        id: "gq-i-2",
        question: "What are the intervals that build a basic Major Triad?",
        options: [
          "Root, Minor 3rd, Perfect 5th",
          "Root, Major 3rd, Perfect 5th",
          "Root, 4th, Major 7th",
          "Root, Major 2nd, Diminished 5th"
        ],
        answer: 1,
        explanation: "A major triad consists of the Root note, a Major 3rd (4 semitones up), and a Perfect 5th (7 semitones up from the root)."
      }
    ],
    "advanced": [
      {
        id: "gq-a-1",
        question: "Which characteristic scale degree distinguishes the Dorian mode from the standard Natural Minor (Aeolian) scale?",
        options: ["Minor 2nd", "Major 6th", "Diminished 5th", "Major 7th"],
        answer: 1,
        explanation: "Dorian features a natural (major) 6th degree (1 - 2 - b3 - 4 - 5 - 6 - b7), giving it a brighter, jazzy/funky quality compared to the minor 6th in Aeolian."
      }
    ]
  },
  "mathematics": {
    "beginner": [
      {
        id: "mq-b-1",
        question: "What does the slope 'm' represent in the linear equation y = mx + b?",
        options: [
          "The y-intercept where the line touches the vertical axis.",
          "The rate of change: vertical rise divided by horizontal run (Δy / Δx).",
          "The point where the line curves back.",
          "The area under the linear curve."
        ],
        answer: 1,
        explanation: "The slope m = (y₂ - y₁) / (x₂ - x₁) measures how steeply the line rises or falls for every unit change in x."
      },
      {
        id: "mq-b-2",
        question: "According to the fundamental Pythagorean trigonometric identity, what does sin²(θ) + cos²(θ) equal?",
        options: ["0", "1", "tan(θ)", "π"],
        answer: 1,
        explanation: "On the unit circle where radius r = 1, x = cos(θ) and y = sin(θ). By the Pythagorean theorem x² + y² = 1, so cos²(θ) + sin²(θ) = 1 for all angles."
      }
    ],
    "intermediate": [
      {
        id: "mq-i-1",
        question: "What is the derivative of f(x) = x³ · sin(x) with respect to x?",
        options: [
          "3x² · cos(x)",
          "3x² · sin(x) + x³ · cos(x)",
          "3x² · sin(x) - x³ · cos(x)",
          "x³ · cos(x)"
        ],
        answer: 1,
        explanation: "By the Product Rule (u·v)' = u'v + uv': derivative of x³ is 3x², derivative of sin(x) is cos(x), yielding 3x²·sin(x) + x³·cos(x)."
      },
      {
        id: "mq-i-2",
        question: "If a square matrix A has a determinant equal to 0, what does this mathematically imply?",
        options: [
          "Matrix A is the identity matrix.",
          "Matrix A has no inverse (it is singular) and its linear transformation compresses space into a lower dimension.",
          "All entries in A are zero.",
          "The eigenvalues must all be 1."
        ],
        answer: 1,
        explanation: "A determinant of 0 indicates that the matrix scales n-dimensional volume down to zero, squashing space into a lower dimension; therefore, no unique inverse transformation exists."
      }
    ],
    "advanced": [
      {
        id: "mq-a-1",
        question: "What geometric property does the gradient vector ∇f(x, y) possess relative to the level curves f(x, y) = c?",
        options: [
          "It is tangent (parallel) to the level curves.",
          "It is orthogonal (perpendicular) to the level curves and points in the direction of greatest instantaneous increase.",
          "It always has a length of 1.",
          "It points toward the origin (0, 0)."
        ],
        answer: 1,
        explanation: "The gradient is always perpendicular to the level curves (contour lines) of a scalar field and points in the direction of steepest ascent."
      }
    ]
  },
  "machine-learning": {
    "beginner": [
      {
        id: "mlq-b-1",
        question: "In supervised learning, what is the fundamental purpose of holding out a 'test set'?",
        options: [
          "To speed up the training computation on the GPU.",
          "To evaluate the model's true generalization performance on unseen data that was never used during training or hyperparameter tuning.",
          "To provide labels that the model can copy directly.",
          "To increase the total number of parameters in the network."
        ],
        answer: 1,
        explanation: "Evaluating on the training set risks measuring mere memorization (overfitting). A holdout test set accurately measures how well the model generalizes to new data."
      },
      {
        id: "mlq-b-2",
        question: "What problem occurs when a machine learning model exhibits very high training accuracy but very poor test set accuracy?",
        options: ["Underfitting", "Overfitting", "Zero bias", "Data leakage"],
        answer: 1,
        explanation: "Overfitting happens when a complex model learns noise and idiosyncrasies of the training data rather than the underlying general distribution."
      }
    ],
    "intermediate": [
      {
        id: "mlq-i-1",
        question: "Why is the ReLU (Rectified Linear Unit) activation function favored over Sigmoid in deep hidden layers?",
        options: [
          "Because ReLU is bounded between -1 and 1.",
          "Because ReLU has a constant derivative of 1 for positive inputs, significantly mitigating the vanishing gradient problem and computing much faster.",
          "Because ReLU requires matrix inversion.",
          "Because ReLU produces probabilistic outputs summing to 1."
        ],
        answer: 1,
        explanation: "Sigmoid saturates at 0 and 1 where its derivative is near zero, causing gradients to vanish during backpropagation through deep layers. ReLU (max(0, x)) preserves gradient flow for positive activations."
      },
      {
        id: "mlq-i-2",
        question: "What does the L1 regularization penalty (Lasso) uniquely promote compared to L2 (Ridge)?",
        options: [
          "It prevents division by zero.",
          "It drives less important feature weights exactly to zero, effectively performing automatic feature selection and creating sparse models.",
          "It squares all weights uniformly.",
          "It increases learning rate automatically."
        ],
        answer: 1,
        explanation: "Due to the geometric diamond shape of the L1 norm ball, optimal solutions frequently hit coordinate axes, driving weights to exact zeros."
      }
    ],
    "advanced": [
      {
        id: "mlq-a-1",
        question: "In the transformer self-attention formula Attention(Q, K, V) = softmax(QKᵀ / √d_k)V, why is the dot product scaled by √d_k?",
        options: [
          "To convert negative values into positive values.",
          "To prevent the dot products from growing excessively large in high dimensions, which would push softmax into regions with extremely small gradients.",
          "To normalize token lengths in variable-length batches.",
          "To make the matrix symmetric."
        ],
        answer: 1,
        explanation: "For large key dimensions d_k, the dot products grow in magnitude, driving the softmax function into regions where gradients are vanishingly small. Scaling by 1/√d_k stabilizes variance to 1."
      }
    ]
  },
  "web-development": {
    "beginner": [
      {
        id: "wq-b-1",
        question: "What is the key difference between 'display: block' and 'display: inline' in CSS?",
        options: [
          "Block elements take up the full available width and start on a new line; inline elements take only their content width and do not break lines.",
          "Inline elements can have arbitrary height and width set, while block elements cannot.",
          "Block elements only display text in bold.",
          "There is no difference in modern browsers."
        ],
        answer: 0,
        explanation: "Block elements (e.g. <div>, <p>) stack vertically and take full container width by default, whereas inline elements (e.g. <span>, <a>) flow horizontally with text and ignore top/bottom margins."
      },
      {
        id: "wq-b-2",
        question: "What does the JavaScript 'Array.prototype.map()' function return?",
        options: [
          "A single reduced value.",
          "A new array containing the results of invoking the callback function on every element of the calling array.",
          "A boolean stating if any element matched.",
          "Mutates the original array in place without returning anything."
        ],
        answer: 1,
        explanation: "map() transforms each element immutably, returning a brand new array of the same length without mutating the original input array."
      }
    ],
    "intermediate": [
      {
        id: "wq-i-1",
        question: "In React, why must you never mutate state directly (e.g. state.push(item)) and instead use setter functions or spread copies?",
        options: [
          "JavaScript throws a runtime syntax error on mutation.",
          "React relies on shallow reference equality comparison to detect state changes and schedule component re-renders.",
          "Direct mutation is slower for memory garbage collection.",
          "It causes immediate infinite loops."
        ],
        answer: 1,
        explanation: "If you mutate the existing object or array in place, the object reference remains identical (prevRef === nextRef), so React assumes nothing changed and skips updating the DOM."
      }
    ],
    "advanced": [
      {
        id: "wq-a-1",
        question: "What is the primary performance benefit of React Server Components (RSC) compared to traditional client hydration?",
        options: [
          "They replace the need for CSS.",
          "RSC dependencies remain exclusively on the server and are never bundled into the client JavaScript payload, reducing bundle size to zero for server-only components.",
          "They eliminate backend database queries.",
          "They enable client-side onClick listeners to execute without JavaScript."
        ],
        answer: 1,
        explanation: "RSC execute only on the server and send a lightweight serialized stream of UI nodes. Heavy libraries (markdown parsers, date formatters, database clients) never get shipped down to the user's browser."
      }
    ]
  },
  "spanish": {
    "beginner": [
      {
        id: "sq-b-1",
        question: "When should you use 'Ser' instead of 'Estar' in Spanish?",
        options: [
          "For temporary emotions, physical positions, and immediate locations.",
          "For permanent attributes, identity, profession, origin, and time.",
          "Only when talking about the weather.",
          "Only in questions."
        ],
        answer: 1,
        explanation: "Use Ser for essential characteristics (DOCTOR: Description, Occupation, Characteristic, Time, Origin, Relationship) and Estar for states/locations (PLACE: Position, Location, Action, Condition, Emotion)."
      }
    ],
    "intermediate": [
      {
        id: "sq-i-1",
        question: "Which past tense should be used to describe background weather, age, or habitual actions with no specific end time?",
        options: ["Pretérito Indefinido", "Pretérito Imperfecto", "Futuro Simple", "Subjuntivo Presente"],
        answer: 1,
        explanation: "The imperfect tense (e.g., 'Hacía frío', 'Tenía diez años', 'Jugaba todos los días') describes ongoing background scenery, descriptions, and recurring habits in the past."
      }
    ],
    "advanced": [
      {
        id: "sq-a-1",
        question: "Which verb form completes the subjunctive sentence: 'Es necesario que tú _____ (estudiar) más'?",
        options: ["estudias", "estudies", "estudiabas", "estudiarías"],
        answer: 1,
        explanation: "Impersonal expressions of necessity ('Es necesario que...') trigger the subjunctive mood; for -ar verbs, the subjunctive takes the opposite vowel (-e, so 'estudies')."
      }
    ]
  },
  "tennis": {
    "beginner": [
      {
        id: "tq-b-1",
        question: "Which grip is universally recommended for executing serves, overhead smashes, and volleys?",
        options: ["Western grip", "Continental grip (hammer grip)", "Semi-Western grip", "Two-handed forehand grip"],
        answer: 1,
        explanation: "The Continental grip (bevel 2) allows full forearm pronation on serves and stable underspin/touch control on volleys without changing grips at the net."
      }
    ],
    "intermediate": [
      {
        id: "tq-i-1",
        question: "Why is the 'split step' executed right as the opponent strikes the ball?",
        options: [
          "To rest leg muscles between rallies.",
          "To balance on the balls of both feet with loaded muscle tension, enabling instant explosive movement in any direction.",
          "To distract the opponent's peripheral vision.",
          "To stop running and concede the point."
        ],
        answer: 1,
        explanation: "The split step acts as a plyometric spring: landing lightly on the balls of the feet right as the opponent makes contact allows you to push off instantly toward wherever the ball goes."
      }
    ],
    "advanced": [
      {
        id: "tq-a-1",
        question: "According to the Wardlaw Directionals rule, when receiving a crosscourt shot from your opponent, which direction is the safest high-percentage reply?",
        options: [
          "Down the line over the highest part of the net.",
          "Back crosscourt in the direction the ball came, passing over the lowest center of the net.",
          "Drop shot into the nearest alley.",
          "Underhand lob."
        ],
        answer: 1,
        explanation: "Wardlaw Directionals state that redirecting a ball down the line changes ball momentum across a shorter court and higher net. Returning crosscourt follows the natural ball trajectory over the lowest part of the net with maximum court length."
      }
    ]
  }
};
