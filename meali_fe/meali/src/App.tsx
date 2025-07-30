import React from 'react';
import TextareaField from './components/molecules/TextareaField';

function App() {
  return (
    <div className=" mx-auto">
      <TextareaField
        labelText="내용"
        placeholder="내용을 입력해 주세요."
        helperText="최대 500자까지 입력 가능합니다."
      />
    </div>
  );
}

export default App;
