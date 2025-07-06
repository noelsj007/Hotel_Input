/* eslint-disable react/prop-types */
import { Toolbar, Typography, Button, Box, Avatar } from "@mui/material"; 
import Breadcrumbs from "../components/MiniComponents/Breadcumbs";

import LogoutIcon from '@mui/icons-material/Logout';

import { colors } from '../Const';

const Header = ({ userName, name, onSignOut }) => {

  const avatarText = `${userName[0]?.toUpperCase()}${name[0]?.toUpperCase()}`;

  return (
    <Box position="static" sx={{ background: "#FFFFFF", borderBottom: "1px solid #D1D5DB", borderBottomColor: colors.mtco  }}>
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>

        <Breadcrumbs />

        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-end", ml: "auto" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Avatar sx={{ marginRight: 1 }}>{avatarText}</Avatar>
            <Box sx={{ml: 1}}>
              <Typography variant="body2" sx={{ color: '#343E3D' }}>
                Welcome
              </Typography>
              <Typography variant="body1" sx={{ color: '#343E3D', fontWeight: 'bold' }}>
                {userName} {name}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Button onClick={onSignOut} sx={{ ml: 2 }}>
          <LogoutIcon 
            sx={{color: colors.primary}} 
          />
        </Button>
      </Toolbar>
    </Box>
  );
};

export default Header;
