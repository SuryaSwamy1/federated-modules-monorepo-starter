import React from 'react';
import { Link } from 'react-router-dom';
import Button from 'shared/components/Button';
import InputWithLabel from 'shared/components/InputWithLabel';
import { useCountStore } from 'shared/stores/count';

const Page1: React.FC = () => {
  const { increment, decrement } = useCountStore();
  return (
    <div>
      <h2>Landing page - section 1</h2>
      <p>This page has a 2 text input and a button</p>
      <InputWithLabel label="Landing label 1" />
      <InputWithLabel label="Landing label 2" />
      <br />
      <Button onClick={increment}>Button on landing - increment</Button>
      <Button onClick={decrement}>Button on landing - decrement</Button>
      <p>
        Go to <Link to="../page-2">page-2</Link>
      </p>
    </div>
  );
};

export default Page1;
