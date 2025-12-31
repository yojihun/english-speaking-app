import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const FILE_PATH = path.join(DATA_DIR, 'db.json');

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial Data
const defaultData = {
    settings: {
        apiKey: '',
        goal: 'Introduce yourself',
        expressions: 'My name is..., I am from...'
    },
    logs: []
};

export function readDb() {
    if (!fs.existsSync(FILE_PATH)) {
        fs.writeFileSync(FILE_PATH, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
    try {
        const file = fs.readFileSync(FILE_PATH, 'utf-8');
        return JSON.parse(file);
    } catch (e) {
        return defaultData;
    }
}

export function writeDb(data) {
    fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));
}
