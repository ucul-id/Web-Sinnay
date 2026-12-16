import 'dotenv/config';
import { createStandaloneApiApp } from './app.ts';

const PORT = Number(process.env.PORT || process.env.API_PORT || 4000);
const app = createStandaloneApiApp();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Sinnay Event Creation API running independently on http://0.0.0.0:${PORT}/api`);
});
