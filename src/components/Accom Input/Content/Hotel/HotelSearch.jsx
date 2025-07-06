import React, { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";
import { useNavigate } from "react-router-dom";
import { showToast } from "../../../../Helper";

import {
  Box,
  Typography,
  Rating,
  Button,
  IconButton,
  Switch,
} from "@mui/material";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { ConfirmDialog } from "primereact/confirmdialog";

import AddIcon from "@mui/icons-material/Add";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import DeleteIcon from "@mui/icons-material/Delete";

import { colors } from "../../../../Const";
import CreateHotel from "./CreateHotelDialog";

const HotelSearch = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const hasHotelAdminPermission = user?.user_access?.permissions?.includes(
    "appusers.HotelManagementAdmin",
  );

  const [hotels, setHotels] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(false);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const toast = React.useRef(null);

  const fetchHotels = async () => {
    try {
      const response = await axiosInstance.get("accom/internal/Hotel");
      if (response.status === 200) {
        setHotels(response.data.hotels || []);
      }
    } catch (error) {
      console.error("Error to fetch the data: ", error);
      showToast(toast, "error", "Error", "Failed to fetch hotels");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchHotels();
  }, []);

  const filteredHotels = hotels.filter((hotel) =>
    hotel.HotelName.toLowerCase().includes(filterText.toLowerCase()),
  );

  const handleActionClick = (action, hotel = []) => {
    if (action === "ratesheet") {
      sessionStorage.setItem("selectedHotel", JSON.stringify(hotel));
      navigate(`/HotelManagement/RateSheet?HotelId=${hotel.HotelId}`);
    } else if (action === "content") {
      sessionStorage.setItem("selectedHotel", JSON.stringify(hotel));
      navigate(`/HotelManagement/Content?HotelId=${hotel.HotelId}`);
    } else if (action === "admin") {
      navigate(`/HotelManagement/Admin`);
    }
  };

  const handleCreateHotel = () => {
    setCreateDialogOpen(true);
  };

  const handleHotelCreated = () => {
    fetchHotels();
    setCreateDialogOpen(false);
  };

  const handleWebToggle = async (hotelId, currentStatus) => {
    try {
      const response = await axiosInstance.put(
        `accom/internal/Hotel/${hotelId}/web-status`,
        {
          IsWeb: !currentStatus,
        },
      );

      if (response.status === 200) {
        // Update the local state to reflect the change
        setHotels((prevHotels) =>
          prevHotels.map((hotel) =>
            hotel.HotelId === hotelId
              ? { ...hotel, IsWeb: !currentStatus }
              : hotel,
          ),
        );
        showToast(
          toast,
          "success",
          "Success",
          "Web status updated successfully",
        );
      }
    } catch (error) {
      console.error("Error updating web status: ", error);
      showToast(toast, "error", "Error", "Failed to update web status");
    }
  };

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          <Typography variant="h4">Hotel Management</Typography>
          {hasHotelAdminPermission && (
            <IconButton
              sx={{ color: colors.primary }}
              size="large"
              onClick={() => handleActionClick("admin")}
              component="a"
              href={`/HotelManagement/Admin`}
            >
              <AdminPanelSettingsOutlinedIcon fontSize="inherit" />
            </IconButton>
          )}
        </Box>
        <Box>
          <Button
            variant="contained"
            sx={{
              mr: 1,
              mb: 0.5,
              height: "2.5rem",
              backgroundColor: colors.primary,
            }}
            onClick={handleCreateHotel}
          >
            <AddIcon /> Add new hotel
          </Button>
          <InputText
            placeholder="Search Hotel..."
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            style={{ width: "25rem" }}
          />
        </Box>
      </Box>

      <DataTable
        value={filteredHotels}
        paginator
        rows={13}
        size="small"
        sortMode="multiple"
        loading={loading}
      >
        <Column
          field="HotelName"
          header="Hotel Name"
          style={{ width: "25%" }}
          sortable
        />
        <Column
          field="HotelGroup"
          header="Hotel Group"
          style={{ width: "10%" }}
          sortable
        />
        <Column
          field="HotelRating"
          header="Hotel Rating"
          style={{ width: "10%" }}
          sortable
          body={(rowData) => (
            <Rating
              name="rating"
              value={rowData.HotelRating || 0}
              precision={0.5}
              readOnly
              sx={{ color: colors.unable }}
            />
          )}
        />
        <Column
          field="IsWeb"
          header="Web"
          style={{ width: "10%" }}
          sortable
          body={(rowData) => (
            <Switch
              checked={rowData.IsWeb || false}
              onChange={() => handleWebToggle(rowData.HotelId, rowData.IsWeb)}
              color="primary"
              size="small"
            />
          )}
        />
        <Column
          header=""
          style={{ width: "20%" }}
          body={(rowData) => (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Typography
                sx={{
                  cursor: "pointer",
                  color: colors.primary,
                  "&:hover": { textDecoration: "underline" },
                }}
                onClick={() => handleActionClick("content", rowData)}
                component="a"
                href={`/HotelManagement/Content?HotelId=${rowData.HotelId}`}
              >
                Content
              </Typography>
              <Typography sx={{ color: colors.unable }}>|</Typography>
              <Typography
                sx={{
                  cursor: "pointer",
                  color: colors.primary,
                  "&:hover": { textDecoration: "underline" },
                }}
                onClick={() => handleActionClick("ratesheet", rowData)}
                component="a"
                href={`/HotelManagement/RateSheet?HotelId=${rowData.HotelId}`}
              >
                Rates
              </Typography>
              <Typography sx={{ color: colors.unable }}>|</Typography>
              <Typography
                sx={{
                  color: colors.unable,
                  cursor: "default",
                }}
              >
                Inventory
              </Typography>
            </Box>
          )}
        />
      </DataTable>

      {/* Create Hotel Dialog */}
      <CreateHotel
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreated={handleHotelCreated}
      />
    </Box>
  );
};

export default HotelSearch;
