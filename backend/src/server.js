import app from './app.js';
import config from './config/index.js';

app.listen(config.port, () => {
  console.log(`Trading Bot API running on port ${config.port}`);
});
