/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import axiosInstance from "../../../../AuthMidleware";

import {
  Box,
  FormControlLabel,
  Checkbox,
  Button,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { InputTextarea } from "primereact/inputtextarea";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";

import { colors } from "../../../../Const";
import { de_formatDate } from "../../../../Helper";

export default function EditRoomType({
  open,
  handleClose,
  roomType,
  onUpdate,
  toast,

  currentHotelId,
  showToast,
}) {
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(true);
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [options, setOptions] = useState({ roomCategories: [], tags: [] });
  const today = new Date();

  const [form, setForm] = useState({
    room_name: "",
    room_category: "",
    description: "",
    dimension: "",
    max_pax: "",
    valid_from: null,
    valid_to: null,
    tag: [],
    is_web: true,
    is_villa: false,
  });

  // Fetch form options (room categories, tags)
  useEffect(() => {
    if (!currentHotelId) return setFormLoading(false);
    setFormLoading(true);
    axiosInstance
      .get(`/accom/RoomTypeForm?hotel_id=${currentHotelId}`)
      .then(({ data }) => {
        setOptions({
          roomCategories: data.form?.room_category?.options ?? [],
          tags: data.form?.tag?.options ?? [],
        });
      })
      .catch(() => {
        setError("Failed to load form data");
        showToast?.(toast, "error", "Error", "Failed to load form data");
      })
      .finally(() => setFormLoading(false));
  }, [currentHotelId, showToast, toast]);

  // Populate form with roomType data only after both roomType and options are loaded
  useEffect(() => {
    if (!roomType || options.roomCategories.length === 0) return;

    // Find matching room_category value for dropdown
    const possibleCategoryIds = [
      roomType.room_category_id,
      roomType.RoomCategoryId,
      roomType.room_category,
      roomType.RoomCategory?.RoomCategoryId,
    ].filter(Boolean);

    const matched = options.roomCategories.find((opt) =>
      possibleCategoryIds.includes(opt.value)
    );
    const categoryValue = matched ? matched.value : "";

    // Extract tags
    const tags =
      roomType.RoomTags?.map((t) => t.TagId) ||
      roomType.tag ||
      roomType.Tags?.map((t) => t.TagId || t.id || t.value) ||
      roomType.room_tags?.map((t) => t.TagId || t.id || t.value) ||
      [];

    setForm({
      room_name: roomType.room_name || roomType.RoomTypeName || "",
      room_category: categoryValue,
      description: roomType.description || roomType.RoomDescription || "",
      dimension: String(roomType.dimension ?? roomType.RoomDimension ?? ""),
      max_pax: String(roomType.max_pax ?? roomType.MaxPax ?? ""),
      valid_from: roomType.valid_from
        ? new Date(roomType.valid_from)
        : roomType.ValidFrom
        ? new Date(roomType.ValidFrom)
        : null,
      valid_to: roomType.valid_to
        ? new Date(roomType.valid_to)
        : roomType.ValidTo
        ? new Date(roomType.ValidTo)
        : null,
      tag: tags,
      is_web: roomType.is_web ?? roomType.IsWeb ?? true,
      is_villa: roomType.is_villa ?? roomType.IsVilla ?? false,
    });
  }, [roomType, options.roomCategories]);

  // Generic field update handler
  const onField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormErrors((e) => ({ ...e, [name]: undefined }));
  };

  // Validation
  const validate = () => {
    const err = {};
    if (!form.room_name.trim()) err.room_name = "Room name is required";
    if (!form.room_category) err.room_category = "Room category is required";
    if (!form.valid_from || !form.valid_to)
      err.dates = "Valid from and to are required";
    setFormErrors(err);
    if (Object.keys(err).length) {
      showToast?.(toast, "error", "Validation Error", Object.values(err)[0]);
      return false;
    }
    return true;
  };

  // Save handler
  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        room_name: form.room_name,
        room_category_id: parseInt(form.room_category, 10),
        description: form.description,
        dimension: form.dimension ? parseFloat(form.dimension) : 0,
        max_pax: parseInt(form.max_pax, 10) || 0,
        valid_from: de_formatDate(form.valid_from),
        valid_to: de_formatDate(form.valid_to),
        is_web: form.is_web,
        is_villa: form.is_villa,
        tag: form.tag,
        id_roomtype: roomType.id_roomtype || roomType.RoomTypeId,
      };
      await onUpdate(payload);
      showToast?.(
        toast,
        "success",
        "Success",
        `Room Type "${form.room_name}" updated successfully`
      );
      handleClose();
    } catch (e) {
      const msg =
        e.response?.data?.error || e.message || "Failed to update room type";
      setError(msg);
      showToast?.(toast, "error", "Error", msg);
    }
    setLoading(false);
  };

  // Custom header with Room Type info
  const renderHeader = () => {
    const roomTypeId = roomType?.id_roomtype || roomType?.RoomTypeId || "";
    const roomTypeName = roomType?.room_name || roomType?.RoomTypeName || "";
    const roomCategoryName =
      roomType?.RoomCategory?.RoomCategoryName ||
      options.roomCategories.find((cat) => cat.value === form.room_category)
        ?.label ||
      "";

    return (
      <span>
        Edit Room Type
        {(roomTypeId || roomTypeName) && (
          <span
            style={{
              color: colors.unable || "#666",
              fontSize: "16px",
              marginLeft: "10px",
            }}
          >
            {roomTypeId && `[${roomTypeId}]`}
            {roomTypeName && ` ${roomTypeName}`}
            {roomCategoryName && ` - ${roomCategoryName}`}
          </span>
        )}
      </span>
    );
  };

  if (formLoading)
    return (
      <Dialog
        header={renderHeader()}
        visible={open}
        onHide={handleClose}
        style={{ width: "80vw" }}
      >
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Loading form data...</Typography>
        </Box>
      </Dialog>
    );

  return (
    <Dialog
      header={renderHeader()}
      visible={open}
      onHide={handleClose}
      footer={
        <Box sx={{ display: "flex", justifyContent: "flex-end", p: 2 }}>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={loading || !currentHotelId}
            sx={{ backgroundColor: colors.success }}
          >
            {loading ? <CircularProgress size={24} /> : "Update"}
          </Button>
        </Box>
      }
      style={{ width: "80vw" }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 2 }}>
        {!currentHotelId && (
          <Alert severity="warning">
            <b>Warning:</b> Hotel ID is missing. Submit will fail.
          </Alert>
        )}
        {error && <Alert severity="error">{error}</Alert>}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          {/* Room Name */}
          <Box mb={2}>
            <label htmlFor="room_name">
              <b>Room Name *</b>
            </label>
            <InputText
              id="room_name"
              value={form.room_name || ""}
              onChange={(e) => onField("room_name", e.target.value)}
              style={{ width: "100%" }}
              className={formErrors.room_name && "p-invalid"}
            />
            {formErrors.room_name && (
              <small className="p-error">{formErrors.room_name}</small>
            )}
          </Box>
          {/* Room Category */}
          <Box mb={2}>
            <label htmlFor="room_category">
              <b>Room Category *</b>
            </label>
            <Dropdown
              id="room_category"
              value={form.room_category || ""}
              options={options.roomCategories}
              onChange={(e) => onField("room_category", e.value)}
              optionLabel="label"
              optionValue="value"
              style={{ width: "100%" }}
              className={formErrors.room_category && "p-invalid"}
              placeholder="Select Room Category"
            />
            {formErrors.room_category && (
              <small className="p-error">{formErrors.room_category}</small>
            )}
          </Box>
          {/* Description */}
          <Box mb={2} sx={{ gridColumn: "1 / -1" }}>
            <label htmlFor="description">
              <b>Description</b>
            </label>
            <InputTextarea
              id="description"
              value={form.description || ""}
              onChange={(e) => onField("description", e.target.value)}
              rows={3}
              style={{ width: "100%" }}
            />
          </Box>
          {/* Dimension */}
          <Box mb={2}>
            <label htmlFor="dimension">
              <b>Dimension</b>
            </label>
            <InputText
              id="dimension"
              value={form.dimension || ""}
              onChange={(e) => onField("dimension", e.target.value)}
              style={{ width: "100%" }}
            />
          </Box>
          {/* Max Pax */}
          <Box mb={2}>
            <label htmlFor="max_pax">
              <b>Max Pax</b>
            </label>
            <InputText
              id="max_pax"
              type="number"
              value={form.max_pax || ""}
              onChange={(e) => onField("max_pax", e.target.value)}
              style={{ width: "100%" }}
              className={formErrors.max_pax && "p-invalid"}
            />
            {formErrors.max_pax && (
              <small className="p-error">{formErrors.max_pax}</small>
            )}
          </Box>
          {/* Dates */}
          <Box mb={2}>
            <label htmlFor="valid_from">
              <b>Valid From *</b>
            </label>
            <Calendar
              id="valid_from"
              value={form.valid_from}
              onChange={(e) => onField("valid_from", e.value)}
              dateFormat="dd/mm/yy"
              showIcon
              minDate={today}
              style={{ width: "100%" }}
              className={formErrors.dates && "p-invalid"}
            />
          </Box>
          <Box mb={2}>
            <label htmlFor="valid_to">
              <b>Valid To *</b>
            </label>
            <Calendar
              id="valid_to"
              value={form.valid_to}
              onChange={(e) => onField("valid_to", e.value)}
              dateFormat="dd/mm/yy"
              showIcon
              minDate={form.valid_from || today}
              style={{ width: "100%" }}
              className={formErrors.dates && "p-invalid"}
            />
            {formErrors.dates && (
              <small className="p-error">{formErrors.dates}</small>
            )}
          </Box>
          {/* Tags */}
          <Box mb={2} sx={{ gridColumn: "1 / -1" }}>
            <label htmlFor="tags">
              <b>Select Tags</b>
            </label>
            <MultiSelect
              id="tags"
              value={form.tag || []}
              options={options.tags}
              onChange={(e) => onField("tag", e.value)}
              optionLabel="label"
              optionValue="value"
              placeholder="Select Tags"
              maxSelectedLabels={3}
              style={{ width: "100%" }}
              showSelectAll
              selectAllLabel="Select All"
              className={formErrors.tag && "p-invalid"}
            />
            {formErrors.tag && (
              <small className="p-error">{formErrors.tag}</small>
            )}
          </Box>
          {/* Checkboxes */}
          <Box mb={2} sx={{ gridColumn: "1 / -1" }}>
            <Box sx={{ display: "flex", gap: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.is_web}
                    onChange={(e) => onField("is_web", e.target.checked)}
                  />
                }
                label="Is Web"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.is_villa}
                    onChange={(e) => onField("is_villa", e.target.checked)}
                  />
                }
                label="Is Villa"
              />
            </Box>
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
}
