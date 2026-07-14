import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary">LeadFlow</h1>
          <p className="text-muted-foreground mt-2">Manage your leads like a pro</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
