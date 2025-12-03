import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';

import Page1 from './Page1';

describe('<Page1 />', () => {
  test('should render Page1', async () => {
    const { getByText } = render(
      <MemoryRouter>
        <Page1 />
      </MemoryRouter>
    );
    expect(getByText('Landing page - section 1')).toBeTruthy();
  });
});
