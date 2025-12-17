import React from 'react';
import loaderGif from '../assets/techkart_wheel_spin_highlight.gif';

const Loader = ({ size = 60 }) => {
  return (
    <div className="loader-container">
      <img 
        src={loaderGif} 
        alt="Loading..." 
        style={{ width: size, height: size, objectFit: 'contain' }} 
      />
    </div>
  );
};

export default Loader;
