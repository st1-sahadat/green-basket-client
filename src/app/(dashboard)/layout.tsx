import React from 'react';

const DashboardLayout = ({ children } : { children: React.ReactNode; }) => {
    return (
        <div>
            dashboard layout
            {children}
        </div>
    );
};

export default DashboardLayout;