import { useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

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
  const handleLogin = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        "users/login_mtco",
        {},
        {
          headers: {
            Authorization: `Basic ${token}`,
          },
        }
      );
      if (response.status === 200) {
        const accessToken = response.headers["access-token"];
        const user = response.data;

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
          "Please check your credentials and try again."
        );
      }
    } catch (error) {
      console.error("Login failed", error);
      showToast(
        toast,
        "error",
        "Login failed",
        "Please check your credentials and try again."
      );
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
              loading={loading}
            >
              Login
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
