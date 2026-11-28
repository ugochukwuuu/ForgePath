import {foundations} from './foundations.js';
import {backend} from './backend.js';
import {databases} from './databases.js';
import {payments} from './payments.js';
import {distributed} from './distributed.js';
import {operations} from './operations.js';
import {security} from './security.js';
import {performance} from './performance.js';
import {portfolio} from './portfolio.js';
export const authoredLessons=[...foundations,...backend,...databases,...payments,...distributed,...operations,...security,...performance,...portfolio];
export const readingSources={
 '01':[['MDN JavaScript Guide','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide']],
 '02':[['Node.js documentation','https://nodejs.org/api/'],['Express middleware guide','https://expressjs.com/en/guide/using-middleware/']],
 '03':[['PostgreSQL SQL tutorial','https://www.postgresql.org/docs/current/tutorial-sql.html'],['PostgreSQL transaction isolation','https://www.postgresql.org/docs/current/transaction-iso.html'],['node-postgres pooling','https://node-postgres.com/features/pooling']],
 '04':[['PostgreSQL concurrency and locking','https://www.postgresql.org/docs/current/explicit-locking.html']],
 '05':[['AWS: timeouts, retries and jitter','https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/'],['OpenTelemetry signals','https://opentelemetry.io/docs/concepts/signals/']],
 '06':[['Google Site Reliability Engineering','https://sre.google/sre-book/table-of-contents/'],['OpenTelemetry signals','https://opentelemetry.io/docs/concepts/signals/']],
 '07':[['OWASP authentication guidance','https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html'],['OWASP password storage','https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html'],['OWASP SQL injection prevention','https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html']],
 '08':[['Google Site Reliability Engineering','https://sre.google/sre-book/table-of-contents/']],
 '09':[['Google SRE: reliability, testing and operations','https://sre.google/sre-book/table-of-contents/']]
};
