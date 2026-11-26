# @commerce-os/config

Environment schema and fail-fast loader shared by Commerce OS processes.

```ts
import { loadEnv } from '@commerce-os/config';

const env = loadEnv(); // throws EnvValidationError listing every invalid variable
```

- Variables and defaults are documented in the root [`.env.example`](../../.env.example).
- Error messages name the variable and the problem but **never include the supplied value**, so
  they are safe to log.
