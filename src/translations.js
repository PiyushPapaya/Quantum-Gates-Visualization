export const translations = {
  de: {
    // Header
    title: "Grovers Suchalgorithmus",
    subtitle: "Quantensuche visualisiert",
    
    // Was ist Grover?
    groverIntro: "Was macht dieser Algorithmus?",
    groverExplanation: "Stell dir vor, du suchst eine bestimmte Telefonnummer in einem Telefonbuch mit 1000 Einträgen. Normalerweise musst du im Schnitt 500 Einträge durchgehen. Grovers Algorithmus findet die Nummer in nur etwa 30 Schritten. Das ist der Quantenvorteil.",
    groverHowItWorks: "Der Algorithmus nutzt zwei Tricks: Erst bringt er alle möglichen Antworten gleichzeitig in Betracht (Superposition). Dann verstärkt er schrittweise die richtige Antwort, bis sie am wahrscheinlichsten wird.",
    
    // Configuration
    configuration: "Konfiguration",
    numQubits: "Anzahl Qubits",
    searchTarget: "Gesuchter Zustand",
    states: "Zustände",
    
    // Steps
    steps: "Schritte",
    step: "Schritt",
    initialization: "Start",
    superposition: "Überlagerung",
    marking: "Markierung",
    amplification: "Verstärkung",
    measurement: "Messung",
    iteration: "Durchlauf",
    
    // Step descriptions
    initDescription: "Alle Qubits starten bei 0. Das ist unser Ausgangspunkt, wie bei einem Computer der gerade eingeschaltet wurde.",
    superpositionDescription: "Jetzt passiert etwas Besonderes: Jedes Qubit ist gleichzeitig 0 UND 1. Das klingt ungewöhnlich, ist aber der Schlüssel zur Quantenberechnung. Stell dir vor, du könntest alle Seiten eines Buchs gleichzeitig lesen.",
    markingDescription: "Der gesuchte Zustand bekommt ein negatives Vorzeichen. An der Wahrscheinlichkeit ändert sich noch nichts, aber dieses Vorzeichen wird im nächsten Schritt wichtig.",
    amplificationDescription: "Hier passiert die eigentliche Berechnung: Die Zustände mit positiven und negativen Vorzeichen überlagern sich. Das Ergebnis ist, dass der gesuchte Zustand stärker wird, während alle anderen schwächer werden.",
    measurementDescription: "Jetzt messen wir. Die Überlagerung kollabiert und wir erhalten ein konkretes Ergebnis. Mit hoher Wahrscheinlichkeit ist es genau der Zustand, den wir gesucht haben.",
    
    // Bloch Sphere
    blochSphere: "Blochkugel",
    blochDescription: "Zeigt den Zustand eines einzelnen Qubits",
    blochHint: "Klicke auf die Gatter um zu sehen, wie sie das Qubit verändern. Du kannst die Kugel auch drehen.",
    currentState: "Aktueller Zustand",
    
    // Probabilities
    probabilities: "Wahrscheinlichkeiten",
    probability: "Wahrscheinlichkeit",
    amplitudes: "Amplituden",
    amplitude: "Amplitude",
    targetState: "Gesuchter Zustand",
    negativePhase: "Markiert (negativ)",
    
    // Circuit
    circuit: "Schaltkreis",
    
    // Controls
    play: "Abspielen",
    pause: "Pause",
    back: "Zurück",
    forward: "Weiter",
    reset: "Neu starten",
    
    // Comparison
    comparison: "Klassisch vs. Quanten",
    classicalSearch: "Normale Suche",
    quantumSearch: "Quantensuche",
    attempts: "Versuche im Schnitt",
    rounds: "Durchläufe",
    speedup: "Speedup",
    fasterBy: "schneller",
    
    // Gate Legend
    gateLegend: "Was bedeuten die Symbole?",
    hadamardGate: "H: Erzeugt Überlagerung",
    pauliXGate: "X: Dreht 0 zu 1 und umgekehrt",
    controlledZ: "CZ: Verbindet zwei Qubits",
    measurementGate: "M: Messung",
    
    // Info
    optimalIterations: "Optimale Durchläufe",
    currentStep: "Aktueller Schritt",
    
    // Bloch Sphere Grid
    qubitStates: "Qubitzustände",
    entangled: "Verschränkt",
    entangledHint: "Die Qubits sind miteinander verbunden. Man kann sie nicht mehr einzeln beschreiben.",
    blochGridDescription: "Jede Kugel zeigt ein Qubit",
    
    // LOQC
    loqcTitle: "So baut man das mit Licht",
    loqcLabel: "Photonischer Computer",
    loqcLegend: "Optische Bauteile",
    loqcDescription: "Photonische Quantencomputer nutzen Lichtteilchen statt elektrischer Signale",
    wavePlate: "Wellenplatte",
    beamSplitter: "Strahlteiler",
    polarizer: "Polarisator",
    crystal: "Kristall",
    detector: "Detektor",
    photonSource: "Lichtquelle",
    
    // Theorie
    diracTitle: "Die Schreibweise",
    diracExplanation: "Physiker schreiben Quantenzustände in einer speziellen Form:",
    ketExplanation: "Das Zeichen |0⟩ oder |1⟩ beschreibt einen Zustand. Die senkrechten Striche sind einfach Klammern.",
    braExplanation: "Wenn wir messen wollen, drehen wir die Klammer um: ⟨0| bedeutet wir prüfen ob das Ergebnis 0 ist.",
    braketExplanation: "Schreibt man beides zusammen ⟨0|1⟩, berechnet man wie wahrscheinlich ein bestimmtes Messergebnis ist.",
    normalizationRule: "Alle Wahrscheinlichkeiten zusammen ergeben immer 100 Prozent.",
    
    // Polarisation
    jonesTitle: "Polarisation als Qubit",
    jonesExplanation: "In einem photonischen Computer trägt die Schwingungsrichtung des Lichts die Information:",
    horizontalPol: "Horizontal schwingendes Licht entspricht 0",
    verticalPol: "Vertikal schwingendes Licht entspricht 1",
    diagonalPol: "Diagonal schwingendes Licht ist beides gleichzeitig, also eine Überlagerung",
    antidiagonalPol: "Die andere Diagonale ist ebenfalls eine Überlagerung, aber mit anderem Vorzeichen",
    
    // Mehrere Qubits
    tensorTitle: "Mehrere Qubits zusammen",
    tensorExplanation: "Mit mehr Qubits kannst du mehr Zustände gleichzeitig darstellen:",
    tensorExample: "2 Qubits können 00, 01, 10 und 11 gleichzeitig sein. Das sind 4 Möglichkeiten.",
    tensorDimension: "3 Qubits haben 8 Möglichkeiten, 4 Qubits haben 16. Die Zahl verdoppelt sich mit jedem Qubit.",
    
    // Verschränkung
    bellTitle: "Verschränkung",
    bellExplanation: "Verschränkte Qubits sind wie zwei Würfel, die immer die gleiche Zahl zeigen, egal wie weit sie voneinander entfernt sind:",
    bellPhiPlus: "Beide Qubits ergeben entweder 0 oder 1, aber immer das Gleiche",
    bellPhiMinus: "Ebenfalls immer gleich, aber mit einem technischen Unterschied",
    bellPsiPlus: "Hier messen sie immer das Gegenteil voneinander",
    bellPsiMinus: "Auch gegenteilig, wieder mit technischem Unterschied",
    bellNonlocal: "Das Besondere: Wenn du eins misst, weißt du sofort was das andere ist. Einstein nannte das spukhafte Fernwirkung.",
    
    // Phase
    phaseTitle: "Wellen verstärken und auslöschen",
    phaseExplanation: "Quantenzustände verhalten sich wie Wellen. Wellen können sich verstärken oder auslöschen:",
    phaseFormula: "Jeder Zustand hat neben der Wahrscheinlichkeit auch eine Phase, wie der Zeitpunkt einer Welle.",
    constructiveInterference: "Gleiche Phase: Die Wellen addieren sich und werden stärker",
    destructiveInterference: "Entgegengesetzte Phase: Die Wellen löschen sich aus",
    phaseGrover: "Grover nutzt genau das: Der gesuchte Zustand bekommt eine andere Phase und wird dadurch verstärkt.",
    eulerFormula: "Die Phase beschreibt man mit Winkeln, wie bei einem Kreis",
    
    // LOQC Komponenten
    spdcTitle: "Wie erzeugt man einzelne Lichtteilchen?",
    spdcExplanation: "Ein starker Laserstrahl trifft auf einen speziellen Kristall. Gelegentlich spaltet sich ein Lichtteilchen dabei in zwei auf. Diese zwei Teilchen sind automatisch verschränkt.",
    spdcProbabilistic: "Das passiert nicht bei jedem Versuch. Man muss warten bis es funktioniert.",
    
    snspdsTitle: "Wie erkennt man ein einzelnes Lichtteilchen?",
    snspdsExplanation: "Supraleitende Drähte bei etwa minus 271 Grad Celsius. Wenn ein Lichtteilchen auftrifft, wird der Draht kurz warm und ein Stromsignal entsteht.",
    snspdsEfficiency: "Diese Detektoren erkennen über 95 Prozent aller Lichtteilchen.",
    
    beamSplitterTitle: "Was macht ein Strahlteiler?",
    beamSplitterExplanation: "Ein halbdurchsichtiger Spiegel. Ein Lichtteilchen geht mit 50 Prozent Chance durch und mit 50 Prozent wird es reflektiert. Im Quantenfall macht es beides gleichzeitig.",
    
    wavePlateTitle: "Was macht eine Wellenplatte?",
    wavePlateExplanation: "Ein spezielles Glas, das die Schwingungsrichtung des Lichts dreht:",
    halfWavePlate: "Die halbe Wellenplatte kann horizontal zu vertikal drehen und umgekehrt",
    quarterWavePlate: "Die Viertelwellenplatte macht aus gerader Schwingung eine kreisförmige",
    
    // Gatter
    pauliGatesTitle: "Die wichtigsten Operationen",
    pauliIdentity: "I: Macht gar nichts, der Zustand bleibt wie er ist",
    pauliXDetail: "X: Wie ein NOT in einem normalen Computer. Dreht 0 zu 1 und 1 zu 0",
    pauliYDetail: "Y: Eine Kombination aus X und Z",
    pauliZDetail: "Z: Ändert nur das Vorzeichen von 1, nicht von 0",
    
    hadamardTitle: "Das Hadamard Gatter",
    hadamardMatrix: "Das wichtigste Gatter für Überlagerungen",
    hadamardAction: "Macht aus 0 eine Überlagerung von 0 und 1. Aus einer Überlagerung macht es wieder 0 oder 1.",
    hadamardSelfInverse: "Wenn du es zweimal anwendest, bist du wieder am Anfang",
    hadamardBloch: "Auf der Blochkugel sieht das aus wie eine halbe Drehung",
    
    // Kohärenz
    coherenceTitle: "Wie lange hält die Überlagerung?",
    coherenceExplanation: "Ein Qubit bleibt nur eine bestimmte Zeit in Überlagerung. Danach verliert es seine Quanteneigenschaften.",
    decoherenceExplanation: "Jede Störung von außen, wie Wärme oder Strahlung, zerstört die Überlagerung schneller.",
    photonAdvantage: "Lichtteilchen haben einen Vorteil: Sie interagieren kaum mit ihrer Umgebung und bleiben daher länger stabil.",
    
    // Blochkugel
    blochDetails: "Die Blochkugel verstehen",
    blochParametrization: "Jeder Punkt auf der Kugeloberfläche ist ein möglicher Zustand des Qubits",
    blochTheta: "Oben ist 0, unten ist 1, am Äquator ist es eine Mischung aus beiden zu gleichen Teilen",
    blochPhi: "Die Position auf dem Äquator zeigt die Phase",
    blochGates: "Jede Quantenoperation dreht den Punkt auf der Kugel",
  },
  
  en: {
    // Header
    title: "Grover's Search Algorithm",
    subtitle: "Quantum Search Visualized",
    
    // What is Grover?
    groverIntro: "What does this algorithm do?",
    groverExplanation: "Imagine searching for a specific phone number in a phone book with 1000 entries. Normally you would check about 500 entries on average. Grover's algorithm finds the number in only about 30 steps. That is the quantum advantage.",
    groverHowItWorks: "The algorithm uses two tricks: First it considers all possible answers at once (superposition). Then it amplifies the correct answer step by step until it becomes most likely.",
    
    // Configuration
    configuration: "Configuration",
    numQubits: "Number of Qubits",
    searchTarget: "Target State",
    states: "States",
    
    // Steps
    steps: "Steps",
    step: "Step",
    initialization: "Start",
    superposition: "Superposition",
    marking: "Marking",
    amplification: "Amplification",
    measurement: "Measurement",
    iteration: "Iteration",
    
    // Step descriptions
    initDescription: "All qubits start at 0. This is our starting point, like a computer that just turned on.",
    superpositionDescription: "Now something special happens: Each qubit is 0 AND 1 at the same time. This sounds unusual, but it is the key to quantum computing. Imagine reading all pages of a book at once.",
    markingDescription: "The target state receives a minus sign. The probabilities stay the same for now, but this minus sign becomes important in the next step.",
    amplificationDescription: "Here is where the actual computation happens: The states with positive and negative signs interfere with each other. The result is that the target state becomes stronger, while all others become weaker.",
    measurementDescription: "Now we measure. The superposition collapses and we obtain a concrete result. With high probability it is exactly the state we were looking for.",
    
    // Bloch Sphere
    blochSphere: "Bloch Sphere",
    blochDescription: "Shows the state of a single qubit",
    blochHint: "Click the gates to see how they change the qubit. You can also rotate the sphere.",
    currentState: "Current State",
    
    // Probabilities
    probabilities: "Probabilities",
    probability: "Probability",
    amplitudes: "Amplitudes",
    amplitude: "Amplitude",
    targetState: "Target State",
    negativePhase: "Marked (negative)",
    
    // Circuit
    circuit: "Circuit",
    
    // Controls
    play: "Play",
    pause: "Pause",
    back: "Back",
    forward: "Forward",
    reset: "Reset",
    
    // Comparison
    comparison: "Classical vs. Quantum",
    classicalSearch: "Normal Search",
    quantumSearch: "Quantum Search",
    attempts: "Attempts on average",
    rounds: "Rounds",
    speedup: "Speedup",
    fasterBy: "faster",
    
    // Gate Legend
    gateLegend: "What do the symbols mean?",
    hadamardGate: "H: Creates superposition",
    pauliXGate: "X: Flips 0 to 1 and back",
    controlledZ: "CZ: Connects two qubits",
    measurementGate: "M: Measurement",
    
    // Info
    optimalIterations: "Optimal Iterations",
    currentStep: "Current Step",
    
    // Bloch Sphere Grid
    qubitStates: "Qubit States",
    entangled: "Entangled",
    entangledHint: "The qubits are connected to each other. You cannot describe them separately anymore.",
    blochGridDescription: "Each sphere shows one qubit",
    
    // LOQC
    loqcTitle: "Building this with light",
    loqcLabel: "Photonic Computer",
    loqcLegend: "Optical Components",
    loqcDescription: "Photonic quantum computers use light particles instead of electrical signals",
    wavePlate: "Wave Plate",
    beamSplitter: "Beam Splitter",
    polarizer: "Polarizer",
    crystal: "Crystal",
    detector: "Detector",
    photonSource: "Light Source",
    
    // Theory
    diracTitle: "The Notation",
    diracExplanation: "Physicists write quantum states in a special format:",
    ketExplanation: "The symbol |0⟩ or |1⟩ describes a state. The vertical bars are simply brackets.",
    braExplanation: "When we want to measure, we flip the bracket: ⟨0| means we check if the result is 0.",
    braketExplanation: "Write both together ⟨0|1⟩ and you calculate how likely a certain measurement result is.",
    normalizationRule: "All probabilities together always add up to 100 percent.",
    
    // Polarization
    jonesTitle: "Polarization as Qubit",
    jonesExplanation: "In a photonic computer, the oscillation direction of light carries the information:",
    horizontalPol: "Horizontally oscillating light represents 0",
    verticalPol: "Vertically oscillating light represents 1",
    diagonalPol: "Diagonally oscillating light is both at once, a superposition",
    antidiagonalPol: "The other diagonal is also a superposition, but with different sign",
    
    // Multi Qubit
    tensorTitle: "Multiple Qubits Together",
    tensorExplanation: "With more qubits you can represent more states at once:",
    tensorExample: "2 qubits can be 00, 01, 10 and 11 at the same time. That is 4 possibilities.",
    tensorDimension: "3 qubits have 8 possibilities, 4 qubits have 16. The number doubles with each qubit.",
    
    // Entanglement
    bellTitle: "Entanglement",
    bellExplanation: "Entangled qubits are like two dice that always show the same number, no matter how far apart they are:",
    bellPhiPlus: "Both qubits measure either 0 or 1, but always the same",
    bellPhiMinus: "Also always the same here, but with a technical difference",
    bellPsiPlus: "Here they always measure the opposite of each other",
    bellPsiMinus: "Also opposite, again with technical difference",
    bellNonlocal: "The special thing: When you measure one, you instantly know what the other is. Einstein called this spooky action at a distance.",
    
    // Phase
    phaseTitle: "Waves Amplifying and Canceling",
    phaseExplanation: "Quantum states behave like waves. Waves can amplify or cancel each other:",
    phaseFormula: "Each state has not just probability but also a phase, like the timing of a wave.",
    constructiveInterference: "Same phase: The waves add up and become stronger",
    destructiveInterference: "Opposite phase: The waves cancel out",
    phaseGrover: "Grover uses exactly this: The target state receives a different phase and thereby becomes amplified.",
    eulerFormula: "You describe the phase with angles, like on a circle",
    
    // LOQC Components
    spdcTitle: "How do you create single light particles?",
    spdcExplanation: "A strong laser beam hits a special crystal. Occasionally a light particle splits into two. These two particles are automatically entangled.",
    spdcProbabilistic: "This does not happen every try. You have to wait until it works.",
    
    snspdsTitle: "How do you detect a single light particle?",
    snspdsExplanation: "Superconducting wires at about minus 271 degrees Celsius. When a light particle hits, the wire briefly warms up and creates an electrical signal.",
    snspdsEfficiency: "These detectors catch over 95 percent of all light particles.",
    
    beamSplitterTitle: "What does a beam splitter do?",
    beamSplitterExplanation: "A semitransparent mirror. A light particle has 50 percent chance to pass through and 50 percent to be reflected. In the quantum case it does both at once.",
    
    wavePlateTitle: "What does a wave plate do?",
    wavePlateExplanation: "A special glass that rotates the oscillation direction of light:",
    halfWavePlate: "The half wave plate can rotate horizontal to vertical and back",
    quarterWavePlate: "The quarter wave plate turns linear oscillation into circular",
    
    // Gates
    pauliGatesTitle: "The Main Operations",
    pauliIdentity: "I: Does nothing, the state stays as it is",
    pauliXDetail: "X: Like NOT in a normal computer. Flips 0 to 1 and 1 to 0",
    pauliYDetail: "Y: A combination of X and Z",
    pauliZDetail: "Z: Only changes the sign of 1, not of 0",
    
    hadamardTitle: "The Hadamard Gate",
    hadamardMatrix: "The most important gate for superpositions",
    hadamardAction: "Turns 0 into a superposition of 0 and 1. Turns a superposition back into 0 or 1.",
    hadamardSelfInverse: "If you apply it twice, you are back at the start",
    hadamardBloch: "On the Bloch sphere this looks like a half rotation",
    
    // Coherence
    coherenceTitle: "How long does superposition last?",
    coherenceExplanation: "A qubit only stays in superposition for a limited time. After that it loses its quantum properties.",
    decoherenceExplanation: "Any disturbance from outside, like heat or radiation, destroys the superposition faster.",
    photonAdvantage: "Light particles have an advantage: They barely interact with their environment and therefore stay stable longer.",
    
    // Bloch Sphere
    blochDetails: "Understanding the Bloch Sphere",
    blochParametrization: "Every point on the sphere surface is a possible state of the qubit",
    blochTheta: "Top is 0, bottom is 1, at the equator it is a 50/50 superposition",
    blochPhi: "The position on the equator shows the phase",
    blochGates: "Every quantum operation rotates the point on the sphere",
  }
};

export default translations;
