import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../AuthMidleware";

import { Box, TextField, Button, Typography } from "@mui/material";
import { Toast } from "primereact/toast";

import mtcoLogo from "../assets/mtco_logo.png";
import { colors } from "../Const";
import { showToast } from "../Helper";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const token = btoa(`${username}:${password}`);
  const navigate = useNavigate();
  const toast = useRef(null);
  const [loading, setLoading] = useState(false);

  const handleKeyPress = (event) => {
    if (event.key === "Enter" && !loading) {
      handleLogin();
    }
  };

  const handleLogin = async () => {
    if (!username || !password) {
      showToast(
        toast,
        "error",
        "Validation Error",
        "Please enter both username and password.",
      );
      return;
    }

    try {
      setLoading(true);
      const response = await axiosInstance.post(
        "users/internal/login_mtco",
        {},
        {
          headers: {
            Authorization: `Basic ${token}`,
          },
        },
      );

      if (response.status === 200) {
        const accessToken = response.headers["access-token"];
        const user = response.data;

        if (!accessToken) {
          showToast(
            toast,
            "error",
            "Login failed",
            "Invalid server response. Please contact administrator.",
          );
          return;
        }

        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("lastApiCall", Date.now());
        localStorage.setItem("InitSession", Date.now());

        navigate("/");
      } else {
        showToast(
          toast,
          "error",
          "Login failed",
          "Please check your credentials and try again.",
        );
      }
    } catch (error) {
      console.error("Login failed", error);

      let errorMessage = "Please check your credentials and try again.";

      if (error.response) {
        // Server responded with error status
        switch (error.response.status) {
          case 401:
            errorMessage = "Invalid username or password.";
            break;
          case 403:
            errorMessage = "Access forbidden. Please contact administrator.";
            break;
          case 500:
            errorMessage =
              "Server error. Please try again later or contact administrator.";
            break;
          case 503:
            errorMessage = "Service unavailable. Please try again later.";
            break;
          default:
            errorMessage = `Server error (${error.response.status}). Please try again later.`;
        }
      } else if (error.request) {
        // Request made but no response received
        errorMessage =
          "Cannot connect to server. Please check your internet connection.";
      } else if (error.code === "ECONNABORTED") {
        // Request timeout
        errorMessage = "Request timeout. Please try again.";
      }

      showToast(toast, "error", "Login failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
      }}
    >
      <Toast ref={toast} />
      <Box
        sx={{
          width: "33%",
          backgroundColor: "#f5f5f5",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Box sx={{ width: "70%" }}>
          <Box
            sx={{
              mb: 4,
            }}
          >
            <img
              src={mtcoLogo}
              alt="Mautourco Logo"
              style={{ maxWidth: "250px", height: "auto" }}
            />
          </Box>
          <Typography variant="h4" sx={{ fontFamily: '"Roboto Slab", serif' }}>
            Welcome to Mautourco
          </Typography>
          <Box sx={{ mt: 4 }}>
            <TextField
              fullWidth
              label="Username"
              variant="outlined"
              margin="normal"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              variant="outlined"
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "12px",
                },
              }}
            />

            <Button
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                p: 1.5,
                borderRadius: "8px",
                backgroundColor: colors.mtco2,
              }}
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          width: "67%",
          backgroundColor: "#e0e0e0",
        }}
      ></Box>
    </Box>
  );
};

export default LoginPage;
