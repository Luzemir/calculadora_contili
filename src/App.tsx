import { FC } from 'react';
import Calculator from './components/Calculator/Calculator';
import './App.css';

const App: FC = () => {
    return (
        <div className="app-container">
            <Calculator />
        </div>
    );
};

export default App;
