import { useEffect, Suspense, lazy } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { Box, CircularProgress, CssBaseline } from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";

import Home from "./pages/Home";
import Header from "./components/Header";
import PrivateRoute from "./PrivateRoute";
import Content from "./pages/AccomPage/ContentCard/Content";

import { handleLogout } from "./Helper";
import { setupInterceptors } from "./AuthMidleware";

import "primereact/resources/themes/saga-blue/theme.css";

const Login = lazy(() => import("./pages/Login"));

const HotelManagement = lazy(() => import("./pages/HotelManagement"));
const ResaBot = lazy(() => import("./pages/ResaBot"));

const RateCards = lazy(() => import("./pages/AccomPage/AccomRate/RateCards"));
const HotelAdmin = lazy(() =>
  import("./pages/AccomPage/AccomAdmin/HotelAdmin")
);

const HotelRateSheet = lazy(() =>
  import("./pages/AccomPage/AccomRate/HotelRateSheet")
);
const HotelRates = lazy(() => import("./pages/AccomPage/AccomRate/HotelRates"));
const HotelOffers = lazy(() =>
  import("./pages/AccomPage/AccomRate/HotelOffers")
);
const HotelSharingSupplement = lazy(() =>
  import("./pages/AccomPage/AccomRate/HotelSharingSupplement")
);
const HotelMealSupplement = lazy(() =>
  import("./pages/AccomPage/AccomRate/HotelMealSupplement")
);
const HotelMandatorySupplement = lazy(() =>
  import("./pages/AccomPage/AccomRate/HotelMandatorySupplement")
);
const HotelCancellationPolicy = lazy(() =>
  import("./pages/AccomPage/AccomRate/HotelCancellationPolicy")
);
import HotelAgePolicy from "./pages/AccomPage/AccomRate/HotelAgePolicy";

const RoomType = lazy(() => import("./pages/AccomPage/ContentCard/RoomType"));

const EditHotel = lazy(() => import("./pages/AccomPage/ContentCard/EditHotel"));
const TemplateAgencyMarket = lazy(() =>
  import("./pages/AccomPage/AccomAdmin/TemplateAgencyMarket")
);

const AccountingSytem = lazy(() =>
  import("./pages/Accounting/AccountingSystem")
);
const CashSytem = lazy(() => import("./pages/Accounting/CashSystem"));
const CreditDebitNote = lazy(() =>
  import("./pages/Accounting/CreditDebitNote")
);

const FlightApi = lazy(() => import("./pages/FlightApi"));

const theme = createTheme({});

const App = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    setupInterceptors(navigate);
  }, [navigate]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box>
        {!!user && (
          <Header
            userName={
              user["first_name"].charAt(0).toUpperCase() +
              user["first_name"].slice(1).toLowerCase()
            }
            name={
              user["last_name"].charAt(0).toUpperCase() +
              user["last_name"].slice(1).toLowerCase()
            }
            onSignOut={() => handleLogout(navigate)}
          />
        )}

        <Suspense
          fallback={
            <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
              <CircularProgress />
            </Box>
          }
        >
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              }
            />

            <Route
              path="/HotelManagement"
              element={
                <PrivateRoute>
                  <HotelManagement />
                </PrivateRoute>
              }
            />

            <Route
              path="/HotelManagement/RateSheet"
              element={
                <PrivateRoute>
                  <HotelRateSheet />
                </PrivateRoute>
              }
            />
            <Route
              path="/HotelManagement/RateCard"
              element={
                <PrivateRoute>
                  <RateCards />
                </PrivateRoute>
              }
            />
            <Route
              path="/HotelManagement/RateSheet/Rates"
              element={
                <PrivateRoute>
                  <HotelRates />
                </PrivateRoute>
              }
            />
            <Route
              path="/HotelManagement/RateSheet/Offers"
              element={
                <PrivateRoute>
                  <HotelOffers />
                </PrivateRoute>
              }
            />
            <Route
              path="/HotelManagement/RateSheet/SharingSupplement"
              element={
                <PrivateRoute>
                  <HotelSharingSupplement />
                </PrivateRoute>
              }
            />
            <Route
              path="/HotelManagement/RateSheet/MealSupplement"
              element={
                <PrivateRoute>
                  <HotelMealSupplement />
                </PrivateRoute>
              }
            />
            <Route
              path="/HotelManagement/RateSheet/CompulsorySupplement"
              element={
                <PrivateRoute>
                  <HotelMandatorySupplement />
                </PrivateRoute>
              }
            />
            <Route
              path="/HotelManagement/RateSheet/CancellationPolicy"
              element={
                <PrivateRoute>
                  <HotelCancellationPolicy />
                </PrivateRoute>
              }
            />
            <Route
              path="/HotelManagement/RateSheet/AgePolicy"
              element={
                <PrivateRoute>
                  <HotelAgePolicy />
                </PrivateRoute>
              }
            />

            <Route
              path="/HotelManagement/Content"
              element={
                <PrivateRoute>
                  <Content />
                </PrivateRoute>
              }
            />

            <Route
              path="/HotelManagement/Content/HotelContent"
              element={
                <PrivateRoute>
                  <EditHotel />
                </PrivateRoute>
              }
            />

            <Route
              path="/HotelManagement/Content/RoomManagement"
              element={
                <PrivateRoute>
                  <RoomType />
                </PrivateRoute>
              }
            />

            {/* <Route path="/HotelManagement/Content/HotelAmenities" 
            element={
            <PrivateRoute><HotelAmentites />
            </PrivateRoute>} /> */}

            <Route
              path="/HotelManagement/Admin"
              element={
                <PrivateRoute>
                  <HotelAdmin />
                </PrivateRoute>
              }
            />
            <Route
              path="/HotelManagement/Admin/Template"
              element={
                <PrivateRoute>
                  <TemplateAgencyMarket />
                </PrivateRoute>
              }
            />

            <Route
              path="/ReservationBot"
              element={
                <PrivateRoute>
                  <ResaBot />
                </PrivateRoute>
              }
            />

            <Route
              path="/Accounting"
              element={
                <PrivateRoute>
                  <AccountingSytem />
                </PrivateRoute>
              }
            />
            <Route
              path="/Accounting/CashSystem"
              element={
                <PrivateRoute>
                  <CashSytem />
                </PrivateRoute>
              }
            />
            <Route
              path="/Accounting/CreditDebitNote"
              element={
                <PrivateRoute>
                  <CreditDebitNote />
                </PrivateRoute>
              }
            />

            <Route
              path="/FlightManagement"
              element={
                <PrivateRoute>
                  <FlightApi />
                </PrivateRoute>
              }
            />
          </Routes>
        </Suspense>
      </Box>
    </ThemeProvider>
  );
};

export default App;
