    // Complete B.Tech CSE (NEP 2024-25) Syllabus Data
    export const SYLLABUS = {
      sem1: {
        label: "Semester I",
        totalCredits: 20,
        courses: [
          {
            code: "BCB1T01 / BCB1P01",
            name: "Essentials of Chemistry",
            category: "BSC",
            credits: "2T + 1P",
            hours: "2 Th / 2 P",
            marks: "70 SEE / 30 CIE (Th) · 25/25 (Lab)",
            passing: "45 (Th) · 25 (Lab)",
            units: [
              { id: "s1-chem-u1", title: "UNIT 1: Battery Technology", topics: "Electrochemical & Galvanic Series, Electrochemical & Electrolytic cells. Battery types: primary, secondary & reserve, Lithium-cobalt oxide, Metal-air batteries. Supercapacitors (EDLC, pseudo, asymmetric). H2-O2 fuel cells, amorphous Si & quantum dye-sensitized solar cells." },
              { id: "s1-chem-u2", title: "UNIT 2: Rare Earth Elements & E-Waste Management", topics: "Properties & applications of rare earth elements, Lanthanide contraction. Types of E-wastes, environmental & health risks, segregation and recycling (Hydrometallurgical, pyrometallurgical, direct). Twelve principles of Green Chemistry, Green Computing, Green devices & data servers." },
              { id: "s1-chem-u3", title: "UNIT 3: Nanomaterials", topics: "Introduction, classification, size-dependent properties (surface area, optical, catalytic). Synthesis: Top-down & bottom-up approaches. Carbon nanomaterials: CNT & Graphene types, properties, and applications." },
              { id: "s1-chem-u4", title: "UNIT 4: Material Characterization Techniques", topics: "Beer-Lambert's law & numericals, IR & NMR spectroscopy. Thermal analysis (TGA, DTA, DSC), SEM, TEM, AFM, BET surface area, XRD, DLS particle size analyzer, HPLC & Gas Chromatography." }
            ],
            labs: [
              "1. Estimation of Copper (iodometrically)",
              "2. Estimation of Ni by complexometry / gravimetry",
              "3. Fe(II)/(III) estimation by redox titration",
              "4. Beer's Law verification by spectrophotometer",
              "5. Separation of copper & nickel ions by paper chromatography",
              "6. Redox titration by potentiometry",
              "7. Acid-base titration by potentiometry",
              "8. Acid-base titration by conductometry",
              "9. Virtual Lab: Chromatography",
              "10. Virtual Lab: Spectroscopy"
            ]
          },
          {
            code: "BCB1T02",
            name: "Applied Algebra",
            category: "BSC",
            credits: "3T",
            hours: "3 Th",
            marks: "70 SEE / 30 CIE",
            passing: "45",
            units: [
              { id: "s1-alg-u1", title: "UNIT I: Linear Algebra I", topics: "Linear dependence of vectors, Eigen values & Eigen vectors, Reduction to diagonal form, Iteration method for largest eigen value, Gaussian elimination, LU Decomposition (Crout's method)." },
              { id: "s1-alg-u2", title: "UNIT II: Linear Algebra II", topics: "Vector Space, Subspaces, Basis, Dimension, Linear transformation, Range Space & Rank, Null Space & Nullity, Rank-Nullity Theorem. Inner Product Spaces, Norm, Orthonormal Sets, Positive definite matrices, SVD, Gram-Schmidt process." },
              { id: "s1-alg-u3", title: "UNIT III: Differential Calculus", topics: "Successive differentiation, Leibnitz's Rule, Taylor's & Maclaurin's series, Indeterminate forms & L'Hospital's Rule, Maxima/Minima, Continuity, Differentiability, Rolle's Theorem, Mean Value Theorem." },
              { id: "s1-alg-u4", title: "UNIT IV: Integral Calculus", topics: "Beta and Gamma functions and properties. Curve Tracing (Cartesian). Applications of definite integrals: length of curve, area, volume & surface area of revolution." },
              { id: "s1-alg-u5", title: "UNIT V: Sequence and Series", topics: "Sequence, types, test of convergence, Cauchy sequence, infinite series, power series, Alternating series, tests of convergence & absolute convergence." }
            ],
            labs: []
          },
          {
            code: "BCB1T03 / BCB1P03",
            name: "Problem Solving using 'C'",
            category: "ESC",
            credits: "3T + 1P",
            hours: "3 Th / 2 P",
            marks: "70 SEE / 30 CIE (Th) · 25/25 (Lab)",
            passing: "45 (Th) · 25 (Lab)",
            units: [
              { id: "s1-c-u1", title: "UNIT I: Basics, I/O & Operators", topics: "Structure of C programs, tokens, keywords, identifiers, constants, variables, data types, formatted I/O, arithmetic/relational/logical/bitwise/conditional operators, precedence & associativity, type conversions." },
              { id: "s1-c-u2", title: "UNIT II: Decision Making & Looping", topics: "Simple if, if-else, nested if-else, else-if ladder, switch statement. while, do-while, for loops, jumps in loops (break, continue)." },
              { id: "s1-c-u3", title: "UNIT III: Arrays (1D & 2D)", topics: "1D array declaration/initialization, Linear search, Binary search, Bubble sort, Selection sort. 2D arrays: Matrix multiplication & Transpose." },
              { id: "s1-c-u4", title: "UNIT IV: Strings & Pointers", topics: "Character arrays, string I/O, strlen(), strcpy(), strcmp(), strcat(), strrev(), 2D character arrays. Pointers: declaration, initialization, pointer arithmetic, scale factor, pointers & 1D arrays." },
              { id: "s1-c-u5", title: "UNIT V: Functions & Recursion", topics: "User-defined functions, categories of functions, passing arrays to functions, Recursion: Factorial, X^n, nth Fibonacci number." }
            ],
            labs: [
              "Roots of quadratic equation using if-else ladder",
              "Binary search for a key element in an integer array",
              "Simple calculator using switch construct",
              "Bubble sort on an array of n elements",
              "Generate prime numbers between m & n using nested loops",
              "Recursive factorial & Binomial coefficient nCr",
              "GCD & LCM using Euclid's algorithm",
              "Swap smallest & largest array elements using pointers",
              "Sine of an angle using Taylor series",
              "Matrix multiplication with compatibility check",
              "Row-wise & column-wise sum of matrix using functions",
              "Count vowels & consonants in a string",
              "Selection sort using modular functions"
            ]
          },
          {
            code: "BCB1T04 / BCB1P04",
            name: "Basics of Electronics Engineering",
            category: "ESC",
            credits: "3T + 1P",
            hours: "3 Th / 2 P",
            marks: "70 SEE / 30 CIE (Th) · 50 CIE (Lab)",
            passing: "45 (Th) · 25 (Lab)",
            units: [
              { id: "s1-bee-u1", title: "UNIT I: Analog Electronics & Op-Amps", topics: "Voltage, current, resistance. Passive (R, C, L) & Active (diodes, transistors) components. Operational Amplifiers (Op-Amps), amplifiers, oscillators & simple applications." },
              { id: "s1-bee-u2", title: "UNIT II: Digital Logic & Circuits", topics: "Binary number system, Logic gates (AND, OR, NOT, XOR), Combinational & Sequential circuits, Flip-Flops (RS, JK), Registers, Half & Full Adder, Multiplexer, Decoder, Shift registers, Synchronous counter." },
              { id: "s1-bee-u3", title: "UNIT III: Microcontrollers & Arduino", topics: "Introduction to microcontrollers, Arduino platform, interfacing electronics, ADC & DAC conversion, Sensors (temperature, light, proximity)." },
              { id: "s1-bee-u4", title: "UNIT IV: Embedded Systems & IoT", topics: "Embedded system types, sensor interfacing, actuators (motors, LEDs, relays), IoT architecture & design of simple IoT systems." },
              { id: "s1-bee-u5", title: "UNIT V: Communication Systems", topics: "Analog & digital communication, serial & parallel, wireless topologies, cellular concept & frequency reuse, 4G/5G, CDMA, Wireless LAN, Bluetooth." }
            ],
            labs: ["Practicals based on analog electronics, logic gates, flip-flops, Arduino & sensor interfacing."]
          },
          {
            code: "BVS1P01",
            name: "Web Design Technology (Lab)",
            category: "VSC",
            credits: "2P",
            hours: "4 P",
            marks: "50 SEE / 50 CIE",
            passing: "50",
            units: [
              { id: "s1-web-u1", title: "Modules 1–4: HTML, CSS, Responsive & Typography", topics: "HTML5 structure, semantics, lists, links, forms. CSS selectors, Box Model, layout & positioning. Media queries, Flexbox, Grid, Mobile-First. Web fonts, icons & typography." },
              { id: "s1-web-u2", title: "Modules 5–8: Multimedia, Accessibility, Tools & Deployment", topics: "Image optimization, audio/video embedding. Accessibility & ARIA roles. Git & GitHub, DevTools, debugging. Sass, JavaScript basics, CMS, web hosting & deployment." }
            ],
            labs: []
          },
          {
            code: "BAE1T01 / BAE1P01",
            name: "Communication Skills",
            category: "AEC",
            credits: "1T + 1P",
            hours: "1 Th / 2 P",
            marks: "35 SEE / 15 CIE (Th) · 25/25 (Lab)",
            passing: "23 (Th) · 25 (Lab)",
            units: [
              { id: "s1-com-u1", title: "UNIT I: Grammar", topics: "Tenses & types, sentence types & transformation (Assertive, Affirmative, Negative, Interrogative, Exclamatory), Reported Speech." },
              { id: "s1-com-u2", title: "UNIT II: Fundamentals of Communication", topics: "Verbal & non-verbal communication (Kinesics, Vocalics, Chronemics, Haptics, Proxemics), barriers & overcoming methods." },
              { id: "s1-com-u3", title: "UNIT III: LSRW & Public Speaking", topics: "Listening types & barriers. Public speaking components, overcoming stage fear, do's & don'ts." },
              { id: "s1-com-u4", title: "UNIT IV: Reading & Writing Skills", topics: "Types of reading, passage comprehension, paragraph writing, email etiquette." }
            ],
            labs: ["Barriers to Communication", "Non-verbal Communication", "Listening, Reading & Speaking Skills", "Presentation Skills", "Group Discussion & Interview Techniques"]
          },
          {
            code: "BCC1P01",
            name: "Community Based Participatory Research",
            category: "CC",
            credits: "2P",
            hours: "4 P",
            marks: "100 SEE",
            passing: "50",
            units: [
              { id: "s1-cbpr-u1", title: "Units I–IV: Rural Society, Economy, Institutions & Programmes", topics: "Rural lifestyle & society mapping. Agriculture, SHGs, circular economy & migration. Panchayati Raj & ULBs. National schemes: Swachh Bharat, MGNREGA, Ayushman Bharat, Skill India, Jal Jeevan Mission, AtmaNirbhar Bharat." }
            ],
            labs: ["Field Visits (30%)", "Group Field Project (40%)", "Presentation to Community (30%)"]
          }
        ]
      },
      sem2: {
        label: "Semester II",
        totalCredits: 20,
        courses: [
          {
            code: "BCB2T05 / BCB2P05",
            name: "Mathematical Foundation of Computer Science",
            category: "BSC",
            credits: "3T + 1P",
            hours: "3 Th / 2 P",
            marks: "70 SEE / 30 CIE (Th) · 25/25 (Lab)",
            passing: "45 (Th) · 25 (Lab)",
            units: [
              { id: "s2-mfcs-u1", title: "UNIT I: Relations and Functions", topics: "Ordered pairs, n-tuples, types of relations, composite relation, transitive closure, POSET, Hasse diagrams. Functions: composition, types, characteristic function." },
              { id: "s2-mfcs-u2", title: "UNIT II: Set Theory & Fuzzy Logic", topics: "Set operations, mathematical induction. Fuzzy sets, crisp sets, operations on fuzzy sets, fuzzy relations, overview of fuzzy vs classical logic." },
              { id: "s2-mfcs-u3", title: "UNIT III: Curve Fitting", topics: "Method of Least Squares: straight line, parabola, exponential curves (ae^bx, ab^x, ax^b). Coefficient of correlation, lines of regression, rank correlation." },
              { id: "s2-mfcs-u4", title: "UNIT IV: Algebraic Structures", topics: "Groups, Semigroups, Monoids, Subgroups, Lagrange's theorem, Cosets, Normal subgroup, Quotient group, Homomorphism & Isomorphism." },
              { id: "s2-mfcs-u5", title: "UNIT V: Elementary Combinatorics", topics: "Counting techniques, Pigeonhole principle, generating functions, linear recurrence relations, Inclusion-Exclusion principle." }
            ],
            labs: ["Python: Intro & Basic Commands", "Functions, Relations & Graphs", "Curve Fitting (line, parabola, exponential)", "Coefficient of Correlation", "Recurrence Relations", "Lattices & Boolean Algebra", "Counting Techniques"]
          },
          {
            code: "BCB2T06 / BCB2P06",
            name: "Essentials of Physics",
            category: "BSC",
            credits: "3T + 1P",
            hours: "3 Th / 2 P",
            marks: "70 SEE / 30 CIE (Th) · 50 CIE (Lab)",
            passing: "45 (Th) · 25 (Lab)",
            units: [
              { id: "s2-phy-u1", title: "UNIT I: Quantum Computing", topics: "Bits vs Qubits, quantum entanglement. Wave-particle duality, De-Broglie hypothesis, Davisson-Germer, Heisenberg uncertainty principle, Schrodinger wave equation, 1D infinite potential well." },
              { id: "s2-phy-u2", title: "UNIT II: Optical Fiber", topics: "Structure, Total Internal Reflection (TIR), modes, graded index profile, Numerical Aperture (NA), acceptance angle & cone, attenuation & dispersion." },
              { id: "s2-phy-u3", title: "UNIT III: Semiconductor Physics", topics: "Band gap classification, drift & diffusion current, intrinsic/extrinsic semiconductors. Diodes: PN, Zener, LED, Tunnel, Photo. Transistors: CB & CE modes." },
              { id: "s2-phy-u4", title: "UNIT IV: Electron Optics", topics: "Motion of electron in E & B fields, Bethe's law, electrostatic lens, CRT & CRO block diagrams, trigger & time base circuits." },
              { id: "s2-phy-u5", title: "UNIT V: Nanotechnology", topics: "Top-down & bottom-up approaches, bulk vs nano properties, sol-gel & ball mill processes, Zeolite & Graphene, applications." }
            ],
            labs: ["Quantum computers intro", "Energy gap of semiconductor/thermistor", "V-I characteristics (PN, Zener, Tunnel, LED, CB/CE)", "Hall Effect & Hall Coefficient", "B-H Curve", "Numerical Aperture of Optical Fiber", "CRO calibration & LASER diffraction grating"]
          },
          {
            code: "BCB2T07 / BCB2P07",
            name: "Python Programming",
            category: "ESC",
            credits: "3T + 1P",
            hours: "3 Th / 2 P",
            marks: "70 SEE / 30 CIE (Th) · 25/25 (Lab)",
            passing: "45 (Th) · 25 (Lab)",
            units: [
              { id: "s2-py-u1", title: "UNIT I: Installation, Data Types & I/O", topics: "Internal working of Python, tokens, core data types, print(), variable assignment, input(), eval()." },
              { id: "s2-py-u2", title: "UNIT II: Operators & Control Statements", topics: "Arithmetic, bitwise, compound operators, precedence. Boolean expressions, if-elif-else, while, range(), for loop, break & continue." },
              { id: "s2-py-u3", title: "UNIT III: Functions & Lists", topics: "Function syntax, parameters, local/global scope, recursion, lambda functions. Lists: slicing, comprehension, built-in methods, passing/returning lists." },
              { id: "s2-py-u4", title: "UNIT IV: Tuples, Sets & Dictionaries", topics: "Tuples, zip() & unzip, Sets & set operations, Dictionaries: CRUD, methods, nested dictionaries & traversal." },
              { id: "s2-py-u5", title: "UNIT V: File Handling", topics: "Opening, reading, writing text/numbers, appending data, closing files, seek() function." }
            ],
            labs: ["Practicals based on Units I–V covering control flow, functions, data structures & file handling."]
          },
          {
            code: "BCB2T08",
            name: "Computer Architecture & Organization",
            category: "PCC",
            credits: "2T",
            hours: "2 Th",
            marks: "70 SEE / 30 CIE",
            passing: "45",
            units: [
              { id: "s2-cao-u1", title: "UNIT I: Basic Functional Blocks & ISA", topics: "CPU, memory, I/O subsystems, control unit. Registers, instruction execution cycle, RTL interpretation, addressing modes, instruction sets." },
              { id: "s2-cao-u2", title: "UNIT II: Data Representation & Arithmetic", topics: "Signed numbers, fixed/floating point. Ripple carry & CLA adders. Shift-and-add, Booth multiplier, restoring/non-restoring division." },
              { id: "s2-cao-u3", title: "UNIT III: Memory Organization", topics: "Memory interleaving, memory hierarchy, cache memory, cache vs block size, mapping functions, replacement algorithms, write policies." },
              { id: "s2-cao-u4", title: "UNIT IV: Peripherals, I/O & Interrupts", topics: "Program-controlled, interrupt-driven & DMA transfers. Privileged vs non-privileged instructions, software interrupts, exceptions, process state transitions." }
            ],
            labs: []
          },
          {
            code: "BSE2P01",
            name: "Linux & Shell Programming (SEC)",
            category: "VSC",
            credits: "2P",
            hours: "4 P",
            marks: "50 SEE / 50 CIE",
            passing: "50",
            units: [
              { id: "s2-linux-u1", title: "Shell Scripting Practicals", topics: "Essential Linux commands & shell scripts: reverse a number, username banner, list directories, smart 'see' viewer, cp copy/overwrite, word length, append line with count, UID login count, user info lookup, mail merge." }
            ],
            labs: []
          },
          {
            code: "BIK2T01",
            name: "IKS Basket (Elective)",
            category: "AEC",
            credits: "2T",
            hours: "2 Th",
            marks: "70 SEE / 30 CIE",
            passing: "45",
            units: [
              { id: "s2-iks-a", title: "BIK2T01A: Consciousness Studies", topics: "Psychology, sensory processes, perception, classical conditioning, reinforcement/punishment, memory & forgetting." },
              { id: "s2-iks-b", title: "BIK2T01B: Preserving Art, Culture & Tradition", topics: "Vedic corpus, Indus & Vedic civilizations, Indian painting/dance/music, Ayurveda & Tri-doshas." },
              { id: "s2-iks-c", title: "BIK2T01C: Wellness, Traditional Medicines & Yoga", topics: "Balanced diet, lifestyle diseases, stress & mental health, benefits of yoga, medicinal plants, Vedas & social change." },
              { id: "s2-iks-d", title: "BIK2T01D: Glimpses of Ancient Science & Tech", topics: "Indian mathematicians (Aryabhatta, Brahmagupta, Ramanujan), Vaisheshika atomic theory, Ras-Shala chemistry & metallurgy." }
            ],
            labs: []
          },
          {
            code: "BCC2P01",
            name: "Co-Curricular II",
            category: "CC",
            credits: "2P",
            hours: "4 P",
            marks: "100 SEE",
            passing: "50",
            units: [
              { id: "s2-cc-u1", title: "CC Basket Activities", topics: "Refer to university Co-Curricular Basket for semester-specific practical evaluation." }
            ],
            labs: []
          }
        ]
      }
    };

