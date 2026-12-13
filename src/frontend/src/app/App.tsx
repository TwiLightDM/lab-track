import AppRouter from "./router";
import { AuthProvider } from "./providers/AuthProvider";
import { QueryProvider } from "./providers/QueryProvider";
import "@/app/styles/fonts.sass";
import "@/app/styles/global.sass";

const App = () => {
  return (
    <QueryProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </QueryProvider>
  );
};

export default App;
