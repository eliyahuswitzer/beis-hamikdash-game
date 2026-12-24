// Saving online. It is off, and nothing is shown, while `project` is empty. Google login is off while `client` is empty.
// These are public names of the game's Firebase project, and they are meant to be seen. What protects the data is firestore.rules. Never put a secret or a service account key here.
// `hosts` are the addresses where the game may save online.
export const CLOUD = { project: '', key: '', client: '', hosts: ['eliyahuswitzer.github.io'] };
