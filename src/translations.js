export const translations = {
  de: {
    // Header
    title: "Grover's Suchalgorithmus",
    subtitle: "Quantensuche visualisiert",
    
    // Configuration
    configuration: "Konfiguration",
    numQubits: "Anzahl Qubits",
    searchTarget: "Gesuchter Zustand",
    states: "Zustände",
    
    // Steps
    steps: "Schritte",
    step: "Schritt",
    initialization: "Initialisierung",
    superposition: "Superposition",
    marking: "Markierung",
    amplification: "Verstärkung",
    measurement: "Messung",
    iteration: "Iteration",
    
    // Step descriptions
    initDescription: "Alle Qubits starten im Zustand |0⟩. Dies ist der klassische Ausgangszustand.",
    superpositionDescription: "Das Hadamard-Gatter (H) bringt jedes Qubit in eine gleichmäßige Überlagerung von |0⟩ und |1⟩.",
    markingDescription: "Der gesuchte Zustand wird durch Phasenumkehr markiert. Die Wahrscheinlichkeit bleibt gleich, aber das Vorzeichen ändert sich.",
    amplificationDescription: "Durch Interferenz wird die Amplitude des markierten Zustands verstärkt und die anderen werden abgeschwächt.",
    measurementDescription: "Bei der Messung kollabiert die Superposition. Der gesuchte Zustand wird mit hoher Wahrscheinlichkeit gemessen.",
    
    // Bloch Sphere
    blochSphere: "Bloch-Kugel",
    blochDescription: "Visualisierung der Gate-Effekte auf einem einzelnen Qubit",
    blochHint: "Klicke auf die Gatter, um zu sehen, wie sie den Quantenzustand verändern. Ziehe zum Drehen.",
    currentState: "Aktueller Zustand",
    
    // Probabilities
    probabilities: "Wahrscheinlichkeiten",
    probability: "Wahrscheinlichkeit",
    amplitudes: "Amplituden",
    amplitude: "Amplitude",
    targetState: "Zielzustand",
    negativePhase: "Negative Phase",
    
    // Circuit
    circuit: "Quantenschaltkreis",
    
    // Controls
    play: "Abspielen",
    pause: "Pause",
    back: "Zurück",
    forward: "Weiter",
    reset: "Zurücksetzen",
    
    // Comparison
    comparison: "Klassisch vs. Quanten",
    classicalSearch: "Klassische Suche",
    quantumSearch: "Grover-Algorithmus",
    attempts: "Versuche (Durchschnitt)",
    rounds: "Runden",
    speedup: "Speedup",
    fasterBy: "schneller",
    
    // Gate Legend
    gateLegend: "Gatter-Legende",
    hadamardGate: "Hadamard - Superposition",
    pauliXGate: "Pauli-X - Bit-Flip",
    controlledZ: "Controlled-Z - Phase",
    measurementGate: "Messung",
    
    // Info
    optimalIterations: "Optimale Iterationen",
    currentStep: "Aktueller Schritt",
    
    // Bloch Sphere Grid
    qubitStates: "Qubit-Zustände",
    entangled: "Verschränkt",
    entangledHint: "Verschränkt – Einzelzustand nicht definiert",
    blochGridDescription: "Bloch-Kugeln zeigen den Zustand jedes Qubits",
    
    // LOQC
    loqcTitle: "Optische Implementierung (LOQC)",
    loqcLabel: "Linear Optical QC",
    loqcLegend: "Optische Komponenten",
    loqcDescription: "Wie Quantengatter mit Licht realisiert werden",
    wavePlate: "Wellenplatte",
    beamSplitter: "Strahlteiler",
    polarizer: "Polarisator",
    crystal: "Nichtlinearer Kristall",
    detector: "Detektor",
    photonSource: "Photonenquelle",
  },
  
  en: {
    // Header
    title: "Grover's Search Algorithm",
    subtitle: "Quantum Search Visualized",
    
    // Configuration
    configuration: "Configuration",
    numQubits: "Number of Qubits",
    searchTarget: "Target State",
    states: "States",
    
    // Steps
    steps: "Steps",
    step: "Step",
    initialization: "Initialization",
    superposition: "Superposition",
    marking: "Marking",
    amplification: "Amplification",
    measurement: "Measurement",
    iteration: "Iteration",
    
    // Step descriptions
    initDescription: "All qubits start in state |0⟩. This is the classical starting state.",
    superpositionDescription: "The Hadamard gate (H) puts each qubit into an equal superposition of |0⟩ and |1⟩.",
    markingDescription: "The target state is marked by phase inversion. The probability stays the same, but the sign changes.",
    amplificationDescription: "Through interference, the amplitude of the marked state is amplified while others are diminished.",
    measurementDescription: "Upon measurement, the superposition collapses. The target state is measured with high probability.",
    
    // Bloch Sphere
    blochSphere: "Bloch Sphere",
    blochDescription: "Visualization of gate effects on a single qubit",
    blochHint: "Click the gates to see how they change the quantum state. Drag to rotate.",
    currentState: "Current State",
    
    // Probabilities
    probabilities: "Probabilities",
    probability: "Probability",
    amplitudes: "Amplitudes",
    amplitude: "Amplitude",
    targetState: "Target State",
    negativePhase: "Negative Phase",
    
    // Circuit
    circuit: "Quantum Circuit",
    
    // Controls
    play: "Play",
    pause: "Pause",
    back: "Back",
    forward: "Forward",
    reset: "Reset",
    
    // Comparison
    comparison: "Classical vs. Quantum",
    classicalSearch: "Classical Search",
    quantumSearch: "Grover's Algorithm",
    attempts: "Attempts (Average)",
    rounds: "Rounds",
    speedup: "Speedup",
    fasterBy: "faster",
    
    // Gate Legend
    gateLegend: "Gate Legend",
    hadamardGate: "Hadamard - Superposition",
    pauliXGate: "Pauli-X - Bit Flip",
    controlledZ: "Controlled-Z - Phase",
    measurementGate: "Measurement",
    
    // Info
    optimalIterations: "Optimal Iterations",
    currentStep: "Current Step",
    
    // Bloch Sphere Grid
    qubitStates: "Qubit States",
    entangled: "Entangled",
    entangledHint: "Entangled – Individual state undefined",
    blochGridDescription: "Bloch spheres show the state of each qubit",
    
    // LOQC
    loqcTitle: "Optical Implementation (LOQC)",
    loqcLabel: "Linear Optical QC",
    loqcLegend: "Optical Components",
    loqcDescription: "How quantum gates are realized with light",
    wavePlate: "Wave Plate",
    beamSplitter: "Beam Splitter",
    polarizer: "Polarizer",
    crystal: "Nonlinear Crystal",
    detector: "Detector",
    photonSource: "Photon Source",
  }
};

export default translations;
