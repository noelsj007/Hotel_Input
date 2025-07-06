/* eslint-disable react/prop-types */
import { useState, useEffect, forwardRef, useImperativeHandle, useCallback } from "react";
import axiosInstance from '../../../../AuthMidleware'; 

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Box, IconButton, CircularProgress, Typography, Tooltip } from "@mui/material";

import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';


const RoomDetailTable = forwardRef(({ 
  roomTypeId, 
  onEditDetail, 
  onDeleteDetail, 
  toast,
  showToast
}, ref) => {
  const [roomDetails, setRoomDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Expose refreshData method to parent components
  useImperativeHandle(ref, () => ({
    refreshData
  }));

  const fetchFullRoomDetail = async (detailId) => {
    try {
      const response = await axiosInstance.get("/accom/RoomDetail", {
        params: { RoomDetailId: detailId }
      });
      
      if (response.status === 200 && response.data) {
        return response.data.room_detail || response.data.roomdetail || response.data;
      }
      return null;
    } catch (error) {
      console.error(`Error fetching full details for room detail ${detailId}:`, error);
      return null;
    }
  };

  const fetchRoomDetails = useCallback(async () => {
    if (!roomTypeId) {
      setRoomDetails([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("/accom/RoomDetail", {
        params: { RoomTypeId: roomTypeId }
      });
      
      if (response.status === 200 && response.data) {
        let basicDetails = response.data.room_details || response.data.roomdetails || response.data;
        
        // Handle case where response.data might be an array directly
        if (!Array.isArray(basicDetails)) {
          const possibleArrays = Object.values(response.data).filter(val => Array.isArray(val));
          if (possibleArrays.length > 0) {
            basicDetails = possibleArrays[0];
          } else {
            basicDetails = [];
          }
        }
        
        if (Array.isArray(basicDetails) && basicDetails.length > 0) {
          const fullDetailsPromises = basicDetails.map(detail => {
            const detailId = detail.RoomDetailId || detail.id || detail.roomdetail_id;
            return fetchFullRoomDetail(detailId);
          });
          
          const fullDetailsResults = await Promise.all(fullDetailsPromises);
          const fullDetails = fullDetailsResults.filter(detail => detail !== null);
          
          setRoomDetails(fullDetails);
        } else {
          setRoomDetails([]);
        }
      } else {
        setError("Received unexpected data format from server");
        setRoomDetails([]);
      }
    } catch (error) {
      console.error("Error fetching room details:", error);
      setError(error.response?.data?.error || error.message || "Failed to fetch room details");
      if (toast && showToast) {
        showToast(toast, "error", "Error", error.response?.data?.error || error.message);
      }
      setRoomDetails([]);
    } finally {
      setLoading(false);
    }
  }, [roomTypeId, toast, showToast]);

  const refreshData = useCallback(() => {
    fetchRoomDetails();
  }, [fetchRoomDetails]);

  useEffect(() => {
    refreshData();
  }, [roomTypeId, refreshData]);

  const handleEditDetail = (detail) => {
    if (onEditDetail) {
      onEditDetail(detail);
    }
  };

  // Updated to use confirmDialog with proper toast messages
  const handleDeleteDetail = (detail) => {
    const detailId = detail.RoomDetailId || detail.id;
    const detailName = detail.RoomDetailName || detail.name || "this room detail";
    
    confirmDialog({
      message: `Are you sure you want to delete ${detailName}? This action cannot be undone.`,
      header: 'Confirm Deletion',
      icon: <WarningAmberOutlinedIcon />,
      accept: () => {
        if (onDeleteDetail) {
          // Show in-progress toast
          if (toast && showToast) {
            showToast(toast, "info", "Processing", `Deleting ${detailName}...`);
          }
          
          // Call the delete function
          onDeleteDetail(detailId)
            .then(() => {
              // Show success toast
              if (toast && showToast) {
                showToast(toast, "success", "Deleted", `${detailName} was deleted successfully`);
              }
              // Refresh the data
              refreshData();
            })
            .catch(error => {
              // Show error toast
              if (toast && showToast) {
                showToast(toast, "error", "Error", error.response?.data?.error || error.message || `Failed to delete ${detailName}`);
              }
            });
        }
      }
    });
  };

  const actionTemplate = (rowData) => (
    <Box>
      <Tooltip title="Edit Room Detail">
        <IconButton 
          size="small" 
          onClick={() => handleEditDetail(rowData)}
          sx={{ color: "#2196f3" }}
        >
          <EditOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Delete Room Detail">
        <IconButton 
          size="small" 
          onClick={() => handleDeleteDetail(rowData)}
          sx={{ color: "#f44336" }}
        >
          <DeleteOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );

  // Format the occupancies array to a readable string
  const formatOccupancies = (occupancies) => {
    if (!occupancies || !Array.isArray(occupancies)) return "-";
    
    return occupancies.map(item => 
      item.OccupancyName || item.occupancy_name || item.name || item
    ).join(", ");
  };

  // Format the meal plans array to a readable string
  const formatMealPlans = (mealPlans) => {
    if (!mealPlans || !Array.isArray(mealPlans)) return "-";
    
    return mealPlans.map(item => 
      item.MealPlanName || item.meal_plan_name || item.name || item
    ).join(", ");
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
        <CircularProgress size={24} />
        <Typography sx={{ ml: 2 }}>Loading room details...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Typography color="error" variant="body2" sx={{ p: 2 }}>
        Error: {error}
      </Typography>
    );
  }

  if (!roomTypeId) {
    return (
      <Typography variant="body2" sx={{ p: 2, color: "text.secondary" }}>
        Please select a Room Type to view details.
      </Typography>
    );
  }

  return (
    <Box sx={{ mt: 2 }}>
      {!roomDetails.length ? (
        <Typography variant="body2" sx={{ p: 2, textAlign: "center", color: "text.secondary" }}>
          No room details available for this Room Type.
        </Typography>
      ) : (
        <DataTable 
          value={roomDetails} 
          dataKey="RoomDetailId" 
          responsiveLayout="scroll"
          rowHover
          stripedRows
          size="small"
        >
          <Column 
            field="RoomDetailName" 
            header="Room Detail Name" 
            style={{ width: "26%" }}
            body={(rowData) => rowData.RoomDetailName || rowData.room_detail_name || rowData.name || "N/A"}
          />
          <Column
            header="Occupancies"
            body={(rowData) => formatOccupancies(rowData.Occupancies || rowData.occupancies)}
            style={{ width: "20%" }}
          />
          <Column
            header="Base Meal Plan"
            body={(rowData) => {
              const baseMealPlan = rowData.BaseMealPlan || rowData.base_meal_plan;
              return baseMealPlan ? 
                (baseMealPlan.MealPlanName || baseMealPlan.meal_plan_name || baseMealPlan.name || baseMealPlan) : 
                "-";
            }}
            style={{ width: "15%" }}
          />
          <Column
            header="Available Meal Plan(s)"
            body={(rowData) => formatMealPlans(rowData.AvailableMealPlan || rowData.AvailableMealPlans || rowData.available_meal_plans)}
            style={{ width: "30%" }}
          />
          <Column header="Action" body={actionTemplate} style={{ width: "9%" }} />
        </DataTable>
      )}
      <ConfirmDialog />
    </Box>
  );
});

RoomDetailTable.displayName = "RoomDetailTable";

export default RoomDetailTable;