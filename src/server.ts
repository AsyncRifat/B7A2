import app from './app';
import { env } from './config/env';

if (require.main === module) {
  app.listen(env.port, () => {
    console.log(`DevPulse server running on port ${env.port}`);
  });
}

export default app;
