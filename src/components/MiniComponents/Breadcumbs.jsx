import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { BreadCrumb } from "primereact/breadcrumb";
import { IconButton, Menu, MenuItem } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

import mtcoLogo from "../../assets/mtco_logo.png";
import { colors } from "../../Const";
import { safeParse } from "../../Helper";

const formatSegmentLabel = (str) => {
  const spaced = str.replace(/([a-z])([A-Z])/g, "$1 $2");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

const Breadcrumbs = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const user = safeParse("user");
  const userPermissions = user?.user_access?.permissions || [];
  const ratesheet = safeParse("selectedRateSheet");
  const hotel = safeParse("selectedHotel", {}, sessionStorage);
  const hotelId = hotel ? hotel.HotelId : null;

  const [anchorEl, setAnchorEl] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [menuType, setMenuType] = useState("");

  // Menu configuration
  const homeItems = [
    {
      label: "Hotel Management",
      path: "HotelManagement",
      permission: "appusers.HotelManagement",
    },
    {
      label: "Reservation Bot",
      path: "ReservationBot",
      permission: "appusers.reservation",
    },
    {
      label: "Accounting",
      path: "Accounting",
      permission: "appusers.Accounting",
    },
    {
      label: "Flight Management",
      path: "FlightManagement",
      permission: "appusers.FlightApi",
    },
  ];

  const accomItems = [
    {
      label: "RateSheet",
      path: "RateSheet",
      permission: "appusers.HotelManagement",
    },
    {
      label: "Content",
      path: "Content",
      permission: "appusers.HotelManagement",
    },
    {
      label: "Admin",
      path: "Admin",
      permission: "appusers.HotelManagementAdmin",
    },
  ];

  const contentItems = [
    {
      label: "Hotel Content",
      path: "HotelContent",
      permission: "appusers.HotelManagement",
    },
    {
      label: "Room Management",
      path: "RoomManagement",
      permission: "appusers.HotelManagement",
    },
    // Add more content items as needed
    // {
    //   label: "Hotel Amenities",
    //   path: "HotelAmenities",
    //   permission: "appusers.HotelManagement",
    // },
  ];

  const rateItems = [
    { label: "Rates", path: "Rates", permission: "appusers.HotelManagement" },
    {
      label: "Age Policy",
      path: "AgePolicy",
      permission: "appusers.HotelManagement",
    },
    {
      label: "Sharing Supplement",
      path: "SharingSupplement",
      permission: "appusers.HotelManagement",
    },
    { label: "Meal Supplement", path: "MealSupplement" },
    { label: "Offers", path: "Offers", permission: "appusers.HotelManagement" },
    {
      label: "Compulsory Supplement",
      path: "CompulsorySupplement",
      permission: "appusers.HotelManagement",
    },
    {
      label: "Cancellation Policy",
      path: "CancellationPolicy",
      permission: "appusers.HotelManagement",
    },
  ];

  const accountingItems = [
    {
      label: "Standard Invoice",
      // path: "CashSystem",
      permission: "appusers.StandardInvoiceSystem",
    },
    {
      label: "Cash System",
      path: "CashSystem",
      permission: "appusers.CashSystem",
    },
    {
      label: "Credit & Debit Note",
      path: "CreditDebitNote",
      permission: "appusers.CreditDebitNoteSystem",
    },
  ];

  const getMenuType = (segment) => {
    if (rateItems.some((item) => item.path === segment)) return "rate";
    if (accomItems.some((item) => item.path === segment)) return "accom";
    if (contentItems.some((item) => item.path === segment)) return "content";
    if (accountingItems.some((item) => item.path === segment))
      return "accounting";
    if (homeItems.some((item) => item.path === segment)) return "home";
    return null;
  };

  const handleMenuOpen = (event, segment, type) => {
    event.preventDefault();
    event.stopPropagation();

    let filtered = [];
    if (type === "home") {
      filtered = homeItems
        .filter((item) => item.path !== segment)
        .filter(
          (item) =>
            !item.permission || userPermissions.includes(item.permission)
        );
    } else if (type === "accom") {
      filtered = accomItems
        .filter((item) => item.path !== segment)
        .filter(
          (item) =>
            !item.permission || userPermissions.includes(item.permission)
        );
    } else if (type === "content") {
      filtered = contentItems
        .filter((item) => item.path !== segment)
        .filter(
          (item) =>
            !item.permission || userPermissions.includes(item.permission)
        );
    } else if (type === "rate") {
      filtered = rateItems
        .filter((item) => item.path !== segment)
        .filter(
          (item) =>
            !item.permission || userPermissions.includes(item.permission)
        );
    } else if (type === "accounting") {
      filtered = accountingItems
        .filter((item) => item.path !== segment)
        .filter(
          (item) =>
            !item.permission || userPermissions.includes(item.permission)
        );
    }

    setMenuItems(filtered);
    setMenuType(type);
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => setAnchorEl(null);

  const handleMenuItemClick = (item) => {
    if (menuType === "home") {
      navigate(`/${item.path}`);
    } else if (menuType === "accom") {
      navigate(`/HotelManagement/${item.path}?HotelId=${hotelId}`);
    } else if (menuType === "content") {
      navigate(`/HotelManagement/Content/${item.path}?HotelId=${hotelId}`);
    } else if (menuType === "rate") {
      navigate(
        `/HotelManagement/RateSheet/${item.path}?RateSheetId=${ratesheet.RateSheetId}`
      );
    } else if (menuType === "accounting") {
      navigate(`/Accounting/${item.path}`);
    }
    handleMenuClose();
  };

  let path = "";
  const segments = location.pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => {
      path += `/${segment}`;
      let label = formatSegmentLabel(segment);

      const type = getMenuType(segment);
      if (type) {
        label = (
          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {formatSegmentLabel(segment)}
            <IconButton
              aria-label={`Open ${type} menu`}
              onClick={(e) => handleMenuOpen(e, segment, type)}
              sx={{ padding: 0, color: colors.primary }}
            >
              <KeyboardArrowDownIcon />
            </IconButton>
          </span>
        );
      }

      const url =
        segment === "RateSheet" && hotelId
          ? `/HotelManagement/RateSheet?HotelId=${hotelId}`
          : path;
      if (segment === "Content" && hotelId) {
        return { label, url: `/HotelManagement/Content?HotelId=${hotelId}` };
      }

      return { label, url };
    });

  const home = {
    icon: <img src={mtcoLogo} alt="Mautourco Logo" style={{ height: 30 }} />,
    url: "/",
  };

  if (segments.length > 0) {
    segments[segments.length - 1].url = null;
  }

  return (
    <>
      <BreadCrumb
        model={segments}
        home={home}
        style={{ border: "none", boxShadow: "none" }}
      />
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {menuItems.map((item) => (
          <MenuItem key={item.path} onClick={() => handleMenuItemClick(item)}>
            {item.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default Breadcrumbs;
