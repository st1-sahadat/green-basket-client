import React from 'react';

const RootLayout = ({ children } : { children: React.ReactNode; }) => {
    return (
        <div>
            <h1>root layout</h1>
            {children}
        </div>
    );
};

export default RootLayout;