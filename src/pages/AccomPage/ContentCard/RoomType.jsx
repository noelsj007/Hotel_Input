import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import axiosInstance from "../../../AuthMidleware";
import { Toast } from "primereact/toast";
import { ConfirmDialog } from "primereact/confirmdialog";

import { Box, Typography, Button } from "@mui/material";
import RoomTypeList from "../../../components/Accom Input/Content/RoomType/RoomTypeList";
import EditRoomType from "../../../components/Accom Input/Content/RoomType/EditRoomType";
import RoomTypeStepper from "../../../components/Accom Input/Content/RoomType/RoomTypeStepper";
import RoomDetailStepper from "../../../components/Accom Input/Content/RoomDetail/RoomDetailStepper";
import EditRoomDetailStepper from "../../../components/Accom Input/Content/RoomDetail/EditRoomDetailStepper";

import { showToast } from "../../../Helper";

const RoomType = () => {
  const location = useLocation();
  const HotelId = new URLSearchParams(location.search).get("HotelId");
  const hotelName = location.state?.hotel?.HotelName || "";

  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listVersion, setListVersion] = useState(0);

  // Filter states
  const [filterRoomName, setFilterRoomName] = useState(null);
  const [filterCategory, setFilterCategory] = useState(null);
  const [filterValidFrom, setFilterValidFrom] = useState(null);
  const [filterValidTo, setFilterValidTo] = useState(null);
  const [filterMaxPax, setFilterMaxPax] = useState(null);

  // Preloaded form data state
  const [preloadedFormData, setPreloadedFormData] = useState({
    roomTypeForm: {
      roomCategoryOptions: [],
      tagOptions: [],
      loaded: false,
    },
    roomDetailForm: {
      occupanciesOptions: [],
      baseMealPlanOptions: [],
      availableMealPlanOptions: [],
      loaded: false,
    },
  });

  // Dialog states
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedRoomType, setSelectedRoomType] = useState(null);

  const [openCreateRoomDetail, setOpenCreateRoomDetail] = useState(false);
  const [currentRoomTypeForDetail, setCurrentRoomTypeForDetail] =
    useState(null);
  const [openEditRoomDetail, setOpenEditRoomDetail] = useState(false);
  const [selectedRoomDetail, setSelectedRoomDetail] = useState(null);

  const [openStepper, setOpenStepper] = useState(false);

  const toast = useRef(null);

  // ---------- FORM DATA LOADERS ----------
  const fetchRoomTypeForm = useCallback(async () => {
    try {
      const res = await axiosInstance.get("/accom/RoomTypeForm");
      setPreloadedFormData((prev) => ({
        ...prev,
        roomTypeForm: {
          roomCategoryOptions: res.data?.form?.room_category?.options || [],
          tagOptions: res.data?.form?.tag?.options || [],
          loaded: true,
        },
      }));
    } catch (err) {
      showToast(
        toast.current,
        "error",
        "Error",
        err.response?.data?.error || err.message
      );
      setPreloadedFormData((prev) => ({
        ...prev,
        roomTypeForm: { roomCategoryOptions: [], tagOptions: [], loaded: true },
      }));
    }
  }, []);

  const fetchRoomDetailForm = useCallback(async () => {
    try {
      const res = await axiosInstance.get("/accom/RoomDetailForm");
      setPreloadedFormData((prev) => ({
        ...prev,
        roomDetailForm: {
          occupanciesOptions: res.data?.form?.occupancies?.options || [],
          baseMealPlanOptions: res.data?.form?.base_meal_plan?.options || [],
          availableMealPlanOptions:
            res.data?.form?.available_meal_plan?.options || [],
          loaded: true,
        },
      }));
    } catch (err) {
      showToast(
        toast.current,
        "error",
        "Error",
        err.response?.data?.error || err.message
      );
      setPreloadedFormData((prev) => ({
        ...prev,
        roomDetailForm: {
          occupanciesOptions: [],
          baseMealPlanOptions: [],
          availableMealPlanOptions: [],
          loaded: true,
        },
      }));
    }
  }, []);
  // ---------- END FORM DATA LOADERS ----------

  // Fetch the list of room types - SKIP if HotelId is missing/null
  const fetchRoomTypes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/accom/RoomType", {
        params: {
          HotelId: HotelId,
          FilterRoomName: filterRoomName,
          FilterRoomCategory: filterCategory,
          FilterMaxPax: filterMaxPax,
          FilterValidFrom: filterValidFrom,
          FilterValidTo: filterValidTo,
        },
      });
      setRoomTypes(res.data.room_types || []);
    } catch (err) {
      console.error("Error fetching room types:", err);
      showToast(
        toast,
        "error",
        "Error",
        err.response?.data?.error || err.message
      );
      setRoomTypes([]);
    } finally {
      setLoading(false);
      setListVersion((v) => v + 1);
    }
  }, [
    HotelId,
    filterValidFrom,
    filterValidTo,
    filterRoomName,
    filterCategory,
    filterMaxPax,
  ]);

  // Initial data fetching - only run if HotelId is present
  useEffect(() => {
    const fetchAllInitialData = async () => {
      if (!HotelId || HotelId === "null") {
        setLoading(false);
        setRoomTypes([]);
        return;
      }
      await fetchRoomTypes();
      await fetchRoomTypeForm();
      await fetchRoomDetailForm();
    };
    fetchAllInitialData();
  }, [fetchRoomTypes, fetchRoomTypeForm, fetchRoomDetailForm, HotelId]);

  // --- CRUD and dialog handlers below (unchanged) ---

  const handleUpdateRoomType = async (updatedData) => {
    const id = updatedData.id_roomtype || updatedData.RoomTypeId;
    if (!id) throw new Error("Missing id_roomtype");
    const payload = { ...updatedData };

    setLoading(true);
    try {
      showToast(
        toast.current,
        "info",
        "Processing",
        `Updating room type "${payload.room_name}"...`
      );
      await axiosInstance.put(`/accom/RoomType?RoomTypeId=${id}`, payload, {
        headers: { "Content-Type": "application/json" },
      });
      showToast(
        toast.current,
        "success",
        "Updated",
        `Room Type "${payload.room_name}" updated successfully`
      );
      setOpenEditDialog(false);
      fetchRoomTypes();
    } catch (err) {
      console.error("Error updating room type:", err);
      showToast(
        toast,
        "error",
        "Error",
        err.response?.data?.error || err.message
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRoomType = async (roomTypeId) => {
    const roomType = roomTypes.find(
      (rt) => rt.id_roomtype === roomTypeId || rt.RoomTypeId === roomTypeId
    );
    const roomTypeName =
      roomType?.room_name || roomType?.RoomTypeName || "selected room type";
    try {
      showToast(
        toast.current,
        "info",
        "Processing",
        `Deleting room type "${roomTypeName}"...`
      );
      await axiosInstance.delete(`/accom/RoomType?RoomTypeId=${roomTypeId}`);
      showToast(
        toast.current,
        "success",
        "Deleted",
        `Room type "${roomTypeName}" was deleted successfully`
      );
      fetchRoomTypes();
      return Promise.resolve();
    } catch (err) {
      showToast(
        toast,
        "error",
        "Error",
        err.response?.data?.error || err.message
      );
      return Promise.reject(err);
    }
  };

  const handleCreateRoomDetailSubmit = async (roomDetailData) => {
    try {
      showToast(toast.current, "info", "Processing", `Creating room detail...`);
      const response = await axiosInstance.post(
        "/accom/RoomDetail",
        roomDetailData
      );
      showToast(
        toast.current,
        "success",
        "Created",
        "Room detail created successfully"
      );
      fetchRoomTypes();
      return response.data;
    } catch (err) {
      console.error("Error creating room detail:", err);
      showToast(
        toast.current,
        "error",
        "Error",
        err.response?.data?.error || err.message
      );
      throw err;
    }
  };

  const handleUpdateRoomDetail = (updatedDetail) => {
    fetchRoomTypes();
    const detailName = updatedDetail?.RoomDetailName || "Room detail";
    showToast(
      toast.current,
      "success",
      "Updated",
      `${detailName} updated successfully`
    );
    showToast(
      toast,
      "success",
      "Updated",
      `${detailName} updated successfully`
    );
  };

  const handleDeleteRoomDetail = async (roomDetailId) => {
    try {
      showToast(toast.current, "info", "Processing", `Deleting room detail...`);
      await axiosInstance.delete(
        `/accom/RoomDetail?RoomDetailId=${roomDetailId}`
      );
      showToast(
        toast.current,
        "success",
        "Deleted",
        "Room detail deleted successfully"
      );
      fetchRoomTypes();
      return Promise.resolve();
    } catch (err) {
      showToast(
        toast,
        "error",
        "Error",
        err.response?.data?.error || err.message
      );
      return Promise.reject(err);
    }
  };

  const handleStepperComplete = () => {
    setOpenStepper(false);
    fetchRoomTypes();
    showToast(
      toast.current,
      "success",
      "Success",
      "Room type and details created successfully"
    );
    showToast(
      toast,
      "success",
      "Success",
      "Room type and details created successfully"
    );
  };

  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <ConfirmDialog />
      <ConfirmDialog />
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">Room Management</Typography>
        {hotelName && (
          <Typography variant="subtitle1" sx={{ ml: 5, color: "#EF7D00" }}>
            {hotelName}
          </Typography>
        )}
        <Box sx={{ ml: "auto" }}>
          <Button
            variant="contained"
            onClick={() => {
              setOpenStepper(true);
            }}
            sx={{
              backgroundColor: "#2196f3",
              "&:hover": { backgroundColor: "#1976d2" },
            }}
          >
            + CREATE ROOM
          </Button>
        </Box>
      </Box>
      <RoomTypeList
        key={listVersion}
        roomTypes={roomTypes}
        loading={loading}
        onEdit={(rt) => {
          setSelectedRoomType(rt);
          setOpenEditDialog(true);
        }}
        onDelete={handleDeleteRoomType}
        onAddRoomDetail={(rt) => {
          setCurrentRoomTypeForDetail(rt);
          setOpenCreateRoomDetail(true);
        }}
        onEditDetail={(rt, rd) => {
          setCurrentRoomTypeForDetail(rt);
          setSelectedRoomDetail(rd);
          setOpenEditRoomDetail(true);
        }}
        onDeleteDetail={handleDeleteRoomDetail}
        toast={toast}
        // Pass filter props
        roomCategoryOptions={preloadedFormData.roomTypeForm.roomCategoryOptions}
        filterRoomName={filterRoomName}
        setFilterRoomName={setFilterRoomName}
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        filterValidFrom={filterValidFrom}
        setFilterValidFrom={setFilterValidFrom}
        filterValidTo={filterValidTo}
        setFilterValidTo={setFilterValidTo}
        filterMaxPax={filterMaxPax}
        setFilterMaxPax={setFilterMaxPax}
        showToast={showToast}
      />
      {/* Edit Room Type Dialog */}
      {openEditDialog && selectedRoomType && (
        <EditRoomType
          open={openEditDialog}
          handleClose={() => setOpenEditDialog(false)}
          roomType={selectedRoomType}
          onUpdate={handleUpdateRoomType}
          toast={toast}
          showToast={showToast}
          currentHotelId={HotelId}
          preloadedFormData={preloadedFormData.roomTypeForm}
        />
      )}
      {/* Add Room Detail Dialog - Using RoomDetailStepper to show steps */}
      {openCreateRoomDetail && currentRoomTypeForDetail && (
        <RoomDetailStepper
          open={openCreateRoomDetail}
          handleClose={() => {
            setOpenCreateRoomDetail(false);
            setCurrentRoomTypeForDetail(null);
          }}
          roomType={currentRoomTypeForDetail}
          currentRoomTypeId={
            currentRoomTypeForDetail.id_roomtype ||
            currentRoomTypeForDetail.RoomTypeId
          }
          onSubmit={handleCreateRoomDetailSubmit}
          showToast={showToast}
          toast={toast}
        />
      )}
      {/* Edit Room Detail Dialog */}
      {openEditRoomDetail && selectedRoomDetail && (
        <EditRoomDetailStepper
          open={openEditRoomDetail}
          handleClose={() => {
            setOpenEditRoomDetail(false);
            setSelectedRoomDetail(null);
            setCurrentRoomTypeForDetail(null);
          }}
          roomDetailData={selectedRoomDetail}
          onUpdated={(updatedDetail) => {
            handleUpdateRoomDetail(updatedDetail);
            setOpenEditRoomDetail(false);
            setSelectedRoomDetail(null);
            setCurrentRoomTypeForDetail(null);
          }}
          showToast={showToast}
          toast={toast}
          hotelId={HotelId}
        />
      )}
      {/* Room Type Stepper for creating complete room with details */}
      <RoomTypeStepper
        open={openStepper}
        handleClose={() => setOpenStepper(false)}
        onSubmit={handleStepperComplete}
        fetchRoomTypes={fetchRoomTypes}
        showToast={showToast}
        toast={toast}
        currentHotelId={HotelId}
        preloadedRoomTypeFormData={preloadedFormData.roomTypeForm}
        preloadedRoomDetailFormData={preloadedFormData.roomDetailForm}
      />
    </Box>
  );
};

export default RoomType;
