import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../Components/Logo";
import api from "../api";

const ServerErrorPage = () => {
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(true);

  const retryConnection = useCallback(async () => {
    setIsChecking(true);

    try {
      // This route must not depend on ProtectedRoute. It checks the
      // backend itself, so refreshing can recover once the API is back.
      await api.get("/api/health/");
      navigate("/", { replace: true });
    } catch (e) {
      console.error("Health check failed:", e);
      // Keep showing this page while the backend is unavailable.
      // Keep showing this page while the backend is unavailable.
    } finally {
      setIsChecking(false);
    }
  }, [navigate]);

  useEffect(() => {
    retryConnection();
  }, [retryConnection]);

  return (
    <>
      <div className="flex  h-screen flex-col justify-center items-center px-10">
        <div className="app-logo w-full text-center  my-[2rem]">
          <Logo fontSize="text-3xl" p={2} />
        </div>
        <h1 className="text-[2rem] lg:text-[3rem] text-center">
          500 - Server Error
        </h1>
        <p className="text-xl text-center">
          Sorry, something went wrong on our end. Please try again later.
        </p>
        <button
          type="button"
          onClick={retryConnection}
          disabled={isChecking}
          className="mt-6 rounded bg-blue-600 px-5 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isChecking ? "Checking connection…" : "Try again"}
        </button>
      </div>
    </>
  );
};

export default ServerErrorPage;
