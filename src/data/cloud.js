// Saving online. It is off, and nothing is shown, while `project` is empty. Google login is off while `client` is empty.
// These are public names of the game's Firebase project, and they are meant to be seen. What protects the data is firestore.rules. Never put a secret or a service account key here.
// `hosts` are the addresses where the game may save online.
export const CLOUD = { project: 'beis-hamikdash-game', key: 'AIzaSyAbd2pfj0IyH1RhTAZP22q-jtEIq1WvRNg', client: '847982183845-cmic1s40ri9djhqnk3m3eqfbeln6kg9q.apps.googleusercontent.com', hosts: ['eliyahuswitzer.github.io'] };
