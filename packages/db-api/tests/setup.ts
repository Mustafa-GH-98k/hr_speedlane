import 'tsconfig-paths/register';

import { setupTestEnvironment } from './helper';

module.exports = async () => {
  await setupTestEnvironment();
};
