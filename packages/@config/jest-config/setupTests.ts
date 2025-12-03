import { jest } from '@jest/globals';

// Import shared package (as peerDependency to avoid circular build dependency)
// This creates a runtime dependency but not a build-time dependency cycle
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const shared = require('shared');
  const {
    Button,
    MemeImage,
    InputWithLabel,
    SomeForm,
    swapObjectKeyValue,
    client,
    useFilms,
    useCountStore,
    api,
  } = shared;

  // explicitly link shared to their actual implementation for tests
  jest.mock('shared/components/Button', () => Button, { virtual: true });
  jest.mock('shared/components/MemeImage', () => MemeImage, { virtual: true });
  jest.mock('shared/components/InputWithLabel', () => InputWithLabel, { virtual: true });
  jest.mock('shared/components/SomeForm', () => SomeForm, { virtual: true });
  jest.mock('shared/utils/transformations', () => ({ swapObjectKeyValue }), { virtual: true });
  jest.mock('shared/utils/api', () => ({ api }), { virtual: true });
  jest.mock('shared/queries/client', () => client, { virtual: true });
  jest.mock('shared/queries/useFilms', () => useFilms, { virtual: true });
  jest.mock(
    'shared/stores/count',
    () => ({
      useCountStore,
    }),
    { virtual: true }
  );
} catch {
  // shared package not available, skip mocks
}
