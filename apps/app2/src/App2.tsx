import * as React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Divider from '@mui/material/Divider';
import Page1 from './pages/page1/Page1';
import Page2 from './pages/page2/Page2';
import Button from 'shared/components/Button';

const App2: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Landing</title>
      </Helmet>
      <div>
        <div>
          <h1>Landing page</h1>
          <p>Welcome to the landing experience.</p>
          <Button>Shared Button - Landing</Button>
        </div>
        <Divider sx={{ marginTop: 2, marginBottom: 2 }} />
        <Routes>
          <Route path="page-1/*" element={<Page1 />} />
          <Route path="page-2/*" element={<Page2 />} />
          <Route path="*" element={<Page2 />} />
        </Routes>
      </div>
    </>
  );
};

export default App2;
