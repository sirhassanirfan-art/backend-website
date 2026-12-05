// Used only on your computer. Vercel imports src/index.js directly.
import app from './src/index.js';

const port = process.env.PORT || 5000;

app.listen(port, () => console.log(`API running at http://localhost:${port}`));
