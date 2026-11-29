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
      { id: "c-r-1", type: "youtube", title: "Chess Beginner Guide: Rules and Fundamentals", url: "https://www.youtube.com/watch?v=OCSbzArwB10", author: "GothamChess", durationOrPages: "25 min video", description: "High-energy breakdown of every piece, legal checkmate, and common beginner blunders." },
      { id: "c-r-2", type: "book", title: "Logical Chess: Move By Move", url: "https://www.amazon.com/dp/0713484640", author: "Irving Chernev", durationOrPages: "256 pages", description: "Every single move in 33 master games explained with zero jargon for beginner learners." },
      { id: "c-r-3", type: "article", title: "The 10 Golden Rules of Chess Openings", url: "https://www.chess.com/article/view/the-ten-golden-rules-of-chess-openings", author: "Chess.com University", durationOrPages: "8 min read", description: "Clear visual breakdown of center control, piece development, and king safety." }
    ],
    "intermediate": [
      { id: "c-r-4", type: "book", title: "Silman's Complete Endgame Course", url: "https://www.amazon.com/dp/1890085103", author: "Jeremy Silman", durationOrPages: "530 pages", description: "Organized by player rating from 1000 to 2400; learn only the endgames you need at your level." },
      { id: "c-r-5", type: "youtube", title: "Understanding Pawn Structures and Strategy", url: "https://www.youtube.com/watch?v=kYv_8E4o5zM", author: "Daniel Naroditsky", durationOrPages: "45 min video", description: "Grandmaster Daniel Naroditsky explains isolated pawns and outposts in real games." },
      { id: "c-r-6", type: "paper", title: "Assessing Positional Value in Chess: Shannon vs Modern Evaluation", url: "https://en.wikipedia.org/wiki/Evaluation_function", author: "Claude Shannon & Chess Programming Wiki", durationOrPages: "15 min read", description: "Analytical overview of how strategic chess features are weighted in position evaluation." }
    ],
    "advanced": [
      { id: "c-r-7", type: "book", title: "Dvoretsky's Endgame Manual (5th Edition)", url: "https://www.amazon.com/dp/1949834162", author: "Mark Dvoretsky", durationOrPages: "440 pages", description: "The definitive master-level reference for technical endgames and deep calculations." },
      { id: "c-r-8", type: "article", title: "Prophylaxis: Thinking Like Anatoly Karpov", url: "https://thechessworld.com/articles/strategy-technique/prophylaxis-art-preventing-opponents-plans/", author: "TheChessWorld", durationOrPages: "12 min read", description: "In-depth guide on restricting counterplay before launching your own offensive." }
    ]
  },
  "guitar": {
    "beginner": [
      { id: "g-r-1", type: "youtube", title: "First Guitar Lesson: Learn Chords & Your First Song", url: "https://www.youtube.com/watch?v=BBz-Jyr23M4", author: "JustinGuitar", durationOrPages: "20 min video", description: "The world standard beginner guitar course: step-by-step hand setup and clean chord switches." },
      { id: "g-r-2", type: "book", title: "Guitar Aerobics: A 52-Week Daily Workout", url: "https://www.amazon.com/dp/1423414357", author: "Troy Nelson", durationOrPages: "112 pages", description: "Daily exercises covering alternate picking, string skipping, bending, and rhythm." },
      { id: "g-r-3", type: "article", title: "How to Read Guitar Tablature (Tabs) in 5 Minutes", url: "https://www.ultimate-guitar.com/lessons/for_beginners/how_to_read_tabs.html", author: "Ultimate Guitar", durationOrPages: "6 min read", description: "Quick illustrated primer on symbols: h (hammer-on), p (pull-off), / (slide), and b (bend)." }
    ],
    "intermediate": [
      { id: "g-r-4", type: "book", title: "The Advancing Guitarist", url: "https://www.amazon.com/dp/0881885894", author: "Mick Goodrick", durationOrPages: "120 pages", description: "Philosophical and practical exercises on single-string scales, triads, and voice leading." },
      { id: "g-r-5", type: "youtube", title: "Visualizing Triads All Over the Fretboard", url: "https://www.youtube.com/watch?v=y2hKk-k9kEQ", author: "Paul Davids", durationOrPages: "18 min video", description: "Unlock the entire neck by breaking down major and minor triads into string sets." }
    ],
    "advanced": [
      { id: "g-r-6", type: "book", title: "Chord Chemistry", url: "https://www.amazon.com/dp/0898986966", author: "Ted Greene", durationOrPages: "112 pages", description: "Legendary jazz harmony compendium covering voice-leading, polytonal chords, and substitutions." }
    ]
  },
  "mathematics": {
    "beginner": [
      { id: "m-r-1", type: "youtube", title: "Algebra Basics: What Is Algebra?", url: "https://www.youtube.com/watch?v=NybHckSEQBI", author: "Math Antics", durationOrPages: "12 min video", description: "Visual and friendly introduction to algebraic variables, terms, and balance." },
      { id: "m-r-2", type: "book", title: "Precalculus in a Nutshell", url: "https://www.amazon.com/dp/1592441300", author: "George F. Simmons", durationOrPages: "128 pages", description: "Concise, elegant overview of geometry, algebra, and trigonometry essentials." }
    ],
    "intermediate": [
      { id: "m-r-3", type: "youtube", title: "Essence of Calculus (Full Series)", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr", author: "3Blue1Brown", durationOrPages: "12 part playlist", description: "Iconic visual geometric intuitions behind derivatives, integrals, and chain rule." },
      { id: "m-r-4", type: "book", title: "Calculus Made Easy", url: "https://www.amazon.com/dp/0312185480", author: "Silvanus P. Thompson & Martin Gardner", durationOrPages: "330 pages", description: "Classic, approachable masterclass demystifying differential and integral calculus." }
    ],
    "advanced": [
      { id: "m-r-5", type: "youtube", title: "Essence of Linear Algebra", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab", author: "3Blue1Brown", durationOrPages: "16 part playlist", description: "Visual animations of vector spaces, linear transformations, matrices, and eigenvectors." },
      { id: "m-r-6", type: "paper", title: "Linear Algebra and Its Applications (Key Notes)", url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/", author: "Prof. Gilbert Strang (MIT)", durationOrPages: "Course Notes", description: "Foundational MIT open course notes on fundamental subspaces and SVD." }
    ]
  },
  "machine-learning": {
    "beginner": [
      { id: "ml-r-1", type: "youtube", title: "Machine Learning Explained in 100 Seconds", url: "https://www.youtube.com/watch?v=ukzFI9rgwfU", author: "Fireship", durationOrPages: "2 min overview", description: "Ultra-fast breakdown of supervised, unsupervised, and reinforcement learning." },
      { id: "ml-r-2", type: "book", title: "Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow", url: "https://www.amazon.com/dp/1098125975", author: "Aurélien Géron", durationOrPages: "850 pages", description: "The industry standard practical guide with runnable code and real-world pipelines." }
    ],
    "intermediate": [
      { id: "ml-r-3", type: "youtube", title: "Neural Networks: Deep Learning by 3Blue1Brown", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi", author: "3Blue1Brown", durationOrPages: "4 part playlist", description: "Visual breakdown of multilayer perceptrons, gradient descent, and backprop calculus." },
      { id: "ml-r-4", type: "book", title: "Deep Learning (Adaptive Computation and Machine Learning)", url: "https://www.deeplearningbook.org/", author: "Ian Goodfellow, Yoshua Bengio, Aaron Courville", durationOrPages: "800 pages", description: "The authoritative textbook on modern neural architectures and optimization." }
    ],
    "advanced": [
      { id: "ml-r-5", type: "paper", title: "Attention Is All You Need (Original Transformer Paper)", url: "https://arxiv.org/abs/1706.03762", author: "Vaswani et al. (Google Brain & Research)", durationOrPages: "15 pages", description: "The seminal paper introducing self-attention mechanisms that power all modern LLMs." },
      { id: "ml-r-6", type: "youtube", title: "Let's build GPT: from scratch, in code, spelled out", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY", author: "Andrej Karpathy", durationOrPages: "2 hours video", description: "Build a character-level generative transformer in PyTorch step-by-step from zero." }
    ]
  },
  "web-development": {
    "beginner": [
      { id: "w-r-1", type: "youtube", title: "HTML & CSS Full Course for Beginners", url: "https://www.youtube.com/watch?v=mU6anWqZJcc", author: "freeCodeCamp", durationOrPages: "6 hours video", description: "Comprehensive, zero-prior-knowledge walkthrough of modern HTML and CSS layout." },
      { id: "w-r-2", type: "book", title: "Eloquent JavaScript (4th Edition)", url: "https://eloquentjavascript.net/", author: "Marijn Haverbeke", durationOrPages: "472 pages (Free online)", description: "Deep, elegant journey into modern JavaScript, functional programming, and web APIs." }
    ],
    "intermediate": [
      { id: "w-r-3", type: "youtube", title: "React 19 Tutorial: Full Guide & Best Practices", url: "https://www.youtube.com/watch?v=bMknfKXIFA8", author: "Traversy Media", durationOrPages: "2.5 hours video", description: "Building modern declarative components, state, hooks, and clean UI state." },
      { id: "w-r-4", type: "article", title: "Modern CSS Solutions for Old CSS Problems", url: "https://moderncss.dev/", author: "Stephanie Eckles", durationOrPages: "Practical series", description: "Grid, flexbox, clamp(), and container queries implemented cleanly." }
    ],
    "advanced": [
      { id: "w-r-5", type: "book", title: "Designing Data-Intensive Applications", url: "https://www.amazon.com/dp/1449373321", author: "Martin Kleppmann", durationOrPages: "616 pages", description: "The master reference on distributed systems, replication, partitioning, and consistency." }
    ]
  },
  "spanish": {
    "beginner": [
      { id: "s-r-1", type: "youtube", title: "Learn Spanish in 4 Hours - Complete Beginner Course", url: "https://www.youtube.com/watch?v=DAp_v7BPvpo", author: "SpanishPod101", durationOrPages: "4 hours video", description: "Essential vocabulary, everyday phrases, pronunciation, and dialogue practice." },
      { id: "s-r-2", type: "book", title: "Madrigal's Magic Key to Spanish", url: "https://www.amazon.com/dp/0385410959", author: "Margarita Madrigal", durationOrPages: "496 pages", description: "Innovative method converting English cognates directly into fluent Spanish." }
    ],
    "intermediate": [
      { id: "s-r-3", type: "youtube", title: "Mastering Pretérito vs Imperfecto", url: "https://www.youtube.com/watch?v=3gA3z92G10U", author: "Butterfly Spanish", durationOrPages: "32 min video", description: "Crystal-clear breakdown of how native speakers instinctively choose the past tense." }
    ],
    "advanced": [
      { id: "s-r-4", type: "book", title: "Practice Makes Perfect: Spanish Subjunctive Up Close", url: "https://www.amazon.com/dp/0071492257", author: "Eric W. Vogt", durationOrPages: "192 pages", description: "Targeted exercises mastering nuanced subjunctive triggers and conditional sentences." }
    ]
  },
  "tennis": {
    "beginner": [
      { id: "t-r-1", type: "youtube", title: "Modern Forehand Technique for Beginners", url: "https://www.youtube.com/watch?v=FjC3Pz7E-Y0", author: "TopSpeed Tennis", durationOrPages: "15 min video", description: "Unit turn, lag, and windshield wiper follow-through explained step-by-step." }
    ],
    "intermediate": [
      { id: "t-r-2", type: "book", title: "Winning Ugly: Mental Warfare in Tennis", url: "https://www.amazon.com/dp/067188400X", author: "Brad Gilbert", durationOrPages: "288 pages", description: "Mastering match strategy, managing momentum, and beating higher-ranked players." }
    ],
    "advanced": [
      { id: "t-a-3", type: "book", title: "The Inner Game of Tennis", url: "https://www.amazon.com/dp/0679778314", author: "W. Timothy Gallwey", durationOrPages: "160 pages", description: "The definitive sports psychology classic on peak performance and uninhibited focus." }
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
