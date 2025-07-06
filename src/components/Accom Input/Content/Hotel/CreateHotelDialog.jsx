/* eslint-disable react/prop-types */
import { useState, useEffect, useCallback } from "react";
import axiosInstance from "../../../../AuthMidleware";
import HotelImageGallery from "./HotelImageGallery";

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
import { MultiSelect } from "primereact/multiselect";
import { InputTextarea } from "primereact/inputtextarea";
import { InputText } from "primereact/inputtext";
import { Rating } from "@mui/material";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { colors } from "../../../../Const";

// Helper to render labeled input fields
const LabeledInput = ({ id, label, children, error, sx }) => (
  <Box mb={2} sx={sx}>
    <label
      htmlFor={id}
      style={{
        display: "block",
        marginBottom: "8px",
        fontWeight: "bold",
      }}
    >
      {label}
    </label>
    {children}
    {error && <small className="p-error">{error}</small>}
  </Box>
);

// Helper for Dropdowns and MultiSelects
const LabeledDropdown = ({
  id,
  label,
  value,
  options,
  onChange,
  error,
  placeholder,
  loading,
  multi,
}) => (
  <LabeledInput id={id} label={label} error={error}>
    {multi ? (
      <MultiSelect
        id={id}
        value={value || []}
        options={options || []}
        onChange={onChange}
        optionLabel="label"
        optionValue="value"
        placeholder={placeholder}
        style={{ width: "100%" }}
        display="chip"
        filter
        showClear
        disabled={loading}
        emptyMessage={`No ${label.toLowerCase()} available`}
        maxSelectedLabels={0}
        selectedItemsLabel={`{0} ${label.toLowerCase()} selected`}
      />
    ) : (
      <Dropdown
        id={id}
        value={value || ""}
        options={options || []}
        onChange={onChange}
        optionLabel="label"
        optionValue="value"
        style={{ width: "100%" }}
        placeholder={placeholder}
        showClear
        disabled={loading}
        emptyMessage={`No ${label.toLowerCase()} available`}
        filter={label === "Country" || label === "Location"}
      />
    )}
  </LabeledInput>
);

// UPDATED: Initial form data with description title fields
const initialFormData = {
  h_name: "",
  h_group: "",
  h_country: "",
  h_region: "",
  location: "",
  tag: [],
  other_amenities: [],
  main_description: "",
  main_description_title: "",
  technical_description: "",
  technical_description_title: "",
  accom_description: "",
  accom_description_title: "",
  description_card: "",
  h_addr: "",
  h_street: "",
  h_town: "",
  h_rating: 0,
  h_our_rating: 0,
  h_check_in: "",
  h_check_out: "",
  h_isweb: false,
  h_ishotel: true,
  latitude: "",
  longitude: "",
};

const CreateHotelDialog = ({ open, onClose, onCreated, showToast }) => {
  const [step, setStep] = useState("form");
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [formLoading, setFormLoading] = useState(true);
  const [createdHotel, setCreatedHotel] = useState(null);

  // Form dropdown options
  const [options, setOptions] = useState({
    group: [],
    country: [],
    region: [],
    location: [],
    tag: [],
    amenities: [],
  });

  const [formData, setFormData] = useState(initialFormData);

  // Image state
  const [mainImage, setMainImage] = useState(null);
  const [otherImages, setOtherImages] = useState([]);

  useEffect(() => {
    if (!open) return;
    setFormLoading(true);
    setError("");
    setStep("form");
    setCreatedHotel(null);
    setMainImage(null);
    setOtherImages([]);

    (async () => {
      try {
        const { data } = await axiosInstance.get("/accom/HotelForm");
        const form = data?.form || {};
        setOptions({
          group: form.h_group?.options || [],
          country: form.h_country?.options || [],
          region: form.h_region?.options || [],
          location: form.location?.options || [],
          tag: form.tag?.options || [],
          amenities: form.other_amenities?.options || [],
        });
      } catch (err) {
        setError(
          err.response?.data?.error ||
            err.message ||
            "Failed to load form options"
        );
        setOptions({
          group: [],
          country: [],
          region: [],
          location: [],
          tag: [],
          amenities: [],
        });
      } finally {
        setFormLoading(false);
      }
    })();

    // Reset form data properly on dialog open
    setFormData({ ...initialFormData });
    setFormErrors({});
  }, [open]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleDropdown = (e, name) => {
    // Handle null/undefined values properly
    const selectedValue = e?.value ?? "";
    setFormData((prev) => ({ ...prev, [name]: selectedValue }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: null }));
  };

  const handleRatingChange = (field) => (_, val) => {
    setFormData((prev) => ({ ...prev, [field]: val ?? 0 }));
    if (formErrors[field])
      setFormErrors((prev) => ({ ...prev, [field]: null }));
  };

  const handleMultiSelect = (e, name) => {
    const selectedValues = e?.value ?? [];
    setFormData((prev) => ({ ...prev, [name]: selectedValues }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: null }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.h_name.trim()) errors.h_name = "Hotel name is required";
    const timeRe = /^([01]?\d|2[0-3]):[0-5]\d$/;
    if (formData.h_check_in && !timeRe.test(formData.h_check_in))
      errors.h_check_in = "Invalid time format (HH:MM)";
    if (formData.h_check_out && !timeRe.test(formData.h_check_out))
      errors.h_check_out = "Invalid time format (HH:MM)";
    if (formData.latitude && isNaN(parseFloat(formData.latitude)))
      errors.latitude = "Must be numeric";
    if (formData.longitude && isNaN(parseFloat(formData.longitude)))
      errors.longitude = "Must be numeric";
    setFormErrors(errors);
    const firstError = Object.values(errors)[0];
    if (firstError && showToast) {
      showToast("error", "Validation Error", firstError);
      return false;
    }
    return true;
  };

  // UPDATED: Hotel Creation Function with description titles
  const handleCreateHotel = async () => {
    if (!validateForm()) return;
    setLoading(true);
    setError("");

    try {
      const payload = {
        h_name: formData.h_name.trim(),
        h_plan_region: 1,
        h_ishotel: formData.h_ishotel ? 1 : 0,
        h_isweb: formData.h_isweb ? 1 : 0,
        active: 1,
        fini: 0,
        h_id_group: 1,
        trailer_status: 0,
      };

      if (formData.h_group && formData.h_group.trim()) {
        payload.h_group = formData.h_group.trim();
      }

      if (formData.h_country && formData.h_country !== "") {
        payload.h_id_country = parseInt(formData.h_country);
      }

      if (formData.h_region && formData.h_region !== "")
        payload.h_region = formData.h_region;
      if (formData.location && formData.location !== "")
        payload.location_id = parseInt(formData.location);

      ["h_addr", "h_street", "h_town", "h_check_in", "h_check_out"].forEach(
        (f) => {
          if (formData[f]?.trim()) payload[f] = formData[f].trim();
        }
      );

      if (formData.h_rating > 0) payload.h_rating = formData.h_rating;
      if (formData.h_our_rating > 0)
        payload.h_our_rating = formData.h_our_rating;
      if (formData.latitude?.trim())
        payload.latitude = formData.latitude.trim();
      if (formData.longitude?.trim())
        payload.longitude = formData.longitude.trim();
      if (formData.tag?.length) payload.tag_ids = formData.tag;
      if (formData.other_amenities?.length)
        payload.other_amenities_ids = formData.other_amenities;
      if (formData.description_card?.trim())
        payload.description_card = formData.description_card.trim();

      // UPDATED: Handle description text fields with custom titles
      if (formData.main_description?.trim()) {
        payload.main_description_text = formData.main_description.trim();
        payload.main_description_title =
          formData.main_description_title?.trim() || "Main Description";
      }
      if (formData.technical_description?.trim()) {
        payload.technical_description_text =
          formData.technical_description.trim();
        payload.technical_description_title =
          formData.technical_description_title?.trim() ||
          "Technical Description";
      }
      if (formData.accom_description?.trim()) {
        payload.accom_description_text = formData.accom_description.trim();
        payload.accom_description_title =
          formData.accom_description_title?.trim() ||
          "Accommodation Description";
      }

      console.log("Creating hotel with payload:", payload);

      const response = await axiosInstance.post("/accom/Hotel", payload, {
        headers: { "Content-Type": "application/json" },
      });

      if (response.status === 201 || response.status === 200) {
        const newHotel = response.data.hotel || response.data;
        setCreatedHotel(newHotel);
        if (showToast) {
          showToast("success", "Success", "Hotel created successfully!");
        }
        onCreated(newHotel);
        onClose();
      } else throw new Error("Unexpected response status: " + response.status);
    } catch (error) {
      let msg = "Unable to create hotel.";
      if (error.response?.data) {
        if (typeof error.response.data === "string") msg = error.response.data;
        else if (error.response.data.error) msg = error.response.data.error;
        else msg = JSON.stringify(error.response.data, null, 2);
      }
      console.error("Hotel creation error:", error.response?.data);
      setError(msg);
      if (showToast) {
        showToast(
          "error",
          "Error",
          error.response?.data?.error || error.message
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleImagesChange = useCallback((newMainImage, newOtherImages) => {
    setMainImage(newMainImage);
    setOtherImages(newOtherImages);
  }, []);

  const handleUploadImages = async () => {
    if (!mainImage && otherImages.length === 0) {
      if (showToast) {
        showToast(
          "warn",
          "Warning",
          "Please add at least one image before uploading"
        );
      }
      return;
    }

    if (!createdHotel?.HotelId) {
      if (showToast) {
        showToast(
          "error",
          "Error",
          "No hotel ID found. Please create hotel first."
        );
      }
      return;
    }

    setImageLoading(true);

    try {
      const imageFormData = new FormData();

      const imageUploadData = {
        h_name: `${createdHotel.HotelName || "Hotel"} - Image Upload`,
        h_plan_region: 1,
        h_ishotel: 1,
        h_isweb: 1,
        active: 1,
        fini: 1,
        h_id_group: 1,
        trailer_status: 0,
      };

      imageFormData.append("data", JSON.stringify(imageUploadData));

      if (mainImage instanceof File) {
        imageFormData.append("main_image", mainImage);
      }

      otherImages.forEach((img) => {
        if (img instanceof File) {
          imageFormData.append("other_images", img);
        }
      });

      const imageResponse = await axiosInstance.post(
        "/accom/Hotel",
        imageFormData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      let newMainImageId = null;
      let newOtherImageIds = [];

      if (imageResponse.data?.hotel?.MainImage?.ImageId) {
        newMainImageId = imageResponse.data.hotel.MainImage.ImageId;
      }

      if (imageResponse.data?.hotel?.OtherImages) {
        newOtherImageIds = imageResponse.data.hotel.OtherImages.map(
          (img) => img.ImageId
        ).filter(Boolean);
      }

      if (imageResponse.data?.hotel?.HotelId) {
        try {
          await axiosInstance.delete(
            `/accom/Hotel?HotelId=${imageResponse.data.hotel.HotelId}&Type=Hotel`
          );
        } catch (cleanupError) {
          console.warn("Failed to cleanup temporary hotel:", cleanupError);
        }
      }

      const updatePayload = {
        h_name: createdHotel.HotelName,
        h_plan_region: 1,
        h_ishotel: 1,
        h_isweb: 1,
        active: 1,
        fini: 1,
        h_id_group: 1,
        trailer_status: 0,
        main_hotel_image_id: newMainImageId,
        other_images_ids: newOtherImageIds,
      };

      await axiosInstance.put(
        `/accom/Hotel?HotelId=${createdHotel.HotelId}`,
        updatePayload,
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (showToast) {
        showToast("success", "Success", "Images uploaded successfully!");
      }
      onCreated(createdHotel);
      onClose();
    } catch (error) {
      console.error("Image upload failed:", error);
      if (showToast) {
        showToast(
          "error",
          "Error",
          error.response?.data?.error || "Failed to upload images"
        );
      }
    } finally {
      setImageLoading(false);
    }
  };

  const handleFinish = () => {
    onCreated(createdHotel);
    onClose();
  };

  const handleDialogClose = () => {
    setError("");
    setFormErrors({});
    setFormData({ ...initialFormData });
    setMainImage(null);
    setOtherImages([]);
    onClose();
  };

  // UPDATED: handleCreateHotelWithImages function with description titles
  const handleCreateHotelWithImages = async () => {
    if (!validateForm()) return;
    setLoading(true);
    setError("");

    try {
      const payload = {
        h_name: formData.h_name.trim(),
        h_plan_region: 1,
        h_ishotel: formData.h_ishotel ? 1 : 0,
        h_isweb: formData.h_isweb ? 1 : 0,
        active: 1,
        fini: 0,
        h_id_group: 1,
        trailer_status: 0,
      };

      if (formData.h_group && formData.h_group.trim()) {
        payload.h_group = formData.h_group.trim();
      }

      if (formData.h_country && formData.h_country !== "") {
        payload.h_id_country = parseInt(formData.h_country);
      }

      if (formData.h_region && formData.h_region !== "")
        payload.h_region = formData.h_region;
      if (formData.location && formData.location !== "")
        payload.location_id = parseInt(formData.location);

      ["h_addr", "h_street", "h_town", "h_check_in", "h_check_out"].forEach(
        (f) => {
          if (formData[f]?.trim()) payload[f] = formData[f].trim();
        }
      );
      if (formData.h_rating > 0) payload.h_rating = formData.h_rating;
      if (formData.h_our_rating > 0)
        payload.h_our_rating = formData.h_our_rating;
      if (formData.latitude?.trim())
        payload.latitude = formData.latitude.trim();
      if (formData.longitude?.trim())
        payload.longitude = formData.longitude.trim();
      if (formData.tag?.length) payload.tag_ids = formData.tag;
      if (formData.other_amenities?.length)
        payload.other_amenities_ids = formData.other_amenities;
      if (formData.description_card?.trim())
        payload.description_card = formData.description_card.trim();

      // UPDATED: Handle description text fields with custom titles
      if (formData.main_description?.trim()) {
        payload.main_description_text = formData.main_description.trim();
        payload.main_description_title =
          formData.main_description_title?.trim() || "Main Description";
      }
      if (formData.technical_description?.trim()) {
        payload.technical_description_text =
          formData.technical_description.trim();
        payload.technical_description_title =
          formData.technical_description_title?.trim() ||
          "Technical Description";
      }
      if (formData.accom_description?.trim()) {
        payload.accom_description_text = formData.accom_description.trim();
        payload.accom_description_title =
          formData.accom_description_title?.trim() ||
          "Accommodation Description";
      }

      const response = await axiosInstance.post("/accom/Hotel", payload, {
        headers: { "Content-Type": "application/json" },
      });

      if (response.status === 201 || response.status === 200) {
        const newHotel = response.data.hotel || response.data;
        setCreatedHotel(newHotel);
        if (showToast) {
          showToast(
            "success",
            "Success",
            "Hotel created successfully! You can now add images."
          );
        }
        setStep("images");
      } else throw new Error("Unexpected response status: " + response.status);
    } catch (error) {
      let msg = "Unable to create hotel.";
      if (error.response?.data) {
        if (typeof error.response.data === "string") msg = error.response.data;
        else if (error.response.data.error) msg = error.response.data.error;
        else msg = JSON.stringify(error.response.data, null, 2);
      }
      console.error("Hotel creation error:", error.response?.data);
      setError(msg);
      if (showToast) {
        showToast(
          "error",
          "Error",
          error.response?.data?.error || error.message
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const renderFormStep = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 2 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2,
        }}
      >
        {/* Basic Information */}
        <LabeledInput
          id="h_name"
          label="Hotel Name *"
          error={formErrors.h_name}
        >
          <InputText
            id="h_name"
            name="h_name"
            value={formData.h_name}
            onChange={handleChange}
            style={{ width: "100%" }}
            className={formErrors.h_name ? "p-invalid" : ""}
            disabled={loading}
            placeholder="Enter hotel name"
          />
        </LabeledInput>
        <LabeledDropdown
          id="h_group"
          label="Group"
          value={formData.h_group}
          options={options.group}
          onChange={(e) => handleDropdown(e, "h_group")}
          loading={loading || formLoading}
          placeholder="Select hotel group (optional)"
        />
        <LabeledDropdown
          id="h_country"
          label="Country"
          value={formData.h_country}
          options={options.country}
          onChange={(e) => handleDropdown(e, "h_country")}
          loading={loading || formLoading}
          placeholder="Select country"
        />
        <LabeledDropdown
          id="h_region"
          label="Region"
          value={formData.h_region}
          options={options.region}
          onChange={(e) => handleDropdown(e, "h_region")}
          loading={loading || formLoading}
          placeholder="Select region"
        />
        <LabeledDropdown
          id="location"
          label="Location"
          value={formData.location}
          options={options.location}
          onChange={(e) => handleDropdown(e, "location")}
          loading={loading || formLoading}
          placeholder="Select location"
        />

        {/* Address fields */}
        <LabeledInput id="h_addr" label="Address">
          <InputText
            id="h_addr"
            name="h_addr"
            value={formData.h_addr}
            onChange={handleChange}
            style={{ width: "100%" }}
            disabled={loading}
            placeholder="Enter hotel address"
          />
        </LabeledInput>
        <LabeledInput id="h_street" label="Street">
          <InputText
            id="h_street"
            name="h_street"
            value={formData.h_street}
            onChange={handleChange}
            style={{ width: "100%" }}
            disabled={loading}
            placeholder="Enter street name"
          />
        </LabeledInput>
        <LabeledInput id="h_town" label="Town">
          <InputText
            id="h_town"
            name="h_town"
            value={formData.h_town}
            onChange={handleChange}
            style={{ width: "100%" }}
            disabled={loading}
            placeholder="Enter town/city"
          />
        </LabeledInput>
        <LabeledInput
          id="latitude"
          label="Latitude"
          error={formErrors.latitude}
        >
          <InputText
            id="latitude"
            name="latitude"
            value={formData.latitude}
            onChange={handleChange}
            style={{ width: "100%" }}
            className={formErrors.latitude ? "p-invalid" : ""}
            disabled={loading}
            placeholder="e.g., -20.032285"
          />
        </LabeledInput>
        <LabeledInput
          id="longitude"
          label="Longitude"
          error={formErrors.longitude}
        >
          <InputText
            id="longitude"
            name="longitude"
            value={formData.longitude}
            onChange={handleChange}
            style={{ width: "100%" }}
            className={formErrors.longitude ? "p-invalid" : ""}
            disabled={loading}
            placeholder="e.g., 57.548363"
          />
        </LabeledInput>
        <LabeledInput
          id="h_check_in"
          label="Check-in Time"
          error={formErrors.h_check_in}
        >
          <InputText
            id="h_check_in"
            name="h_check_in"
            value={formData.h_check_in}
            onChange={handleChange}
            style={{ width: "100%" }}
            placeholder="HH:MM"
            className={formErrors.h_check_in ? "p-invalid" : ""}
            disabled={loading}
          />
        </LabeledInput>
        <LabeledInput
          id="h_check_out"
          label="Check-out Time"
          error={formErrors.h_check_out}
        >
          <InputText
            id="h_check_out"
            name="h_check_out"
            value={formData.h_check_out}
            onChange={handleChange}
            style={{ width: "100%" }}
            placeholder="HH:MM"
            className={formErrors.h_check_out ? "p-invalid" : ""}
            disabled={loading}
          />
        </LabeledInput>
        <LabeledInput id="h_rating" label="Hotel Rating">
          <Rating
            value={formData.h_rating}
            precision={0.5}
            onChange={handleRatingChange("h_rating")}
            disabled={loading}
            size="large"
          />
        </LabeledInput>
        <LabeledInput id="h_our_rating" label="Our Rating">
          <Rating
            value={formData.h_our_rating}
            precision={0.5}
            onChange={handleRatingChange("h_our_rating")}
            disabled={loading}
            size="large"
          />
        </LabeledInput>

        {/* Tags & Amenities - Full Width */}
        <Box sx={{ gridColumn: "1 / -1" }}>
          <LabeledDropdown
            id="tag"
            label="Tags"
            value={formData.tag}
            options={options.tag}
            onChange={(e) => handleMultiSelect(e, "tag")}
            loading={formLoading || loading}
            multi
            placeholder="Select hotel tags"
          />
        </Box>
        <Box sx={{ gridColumn: "1 / -1" }}>
          <LabeledDropdown
            id="other_amenities"
            label="Other Amenities"
            value={formData.other_amenities}
            options={options.amenities}
            onChange={(e) => handleMultiSelect(e, "other_amenities")}
            loading={formLoading || loading}
            multi
            placeholder="Select hotel amenities"
          />
        </Box>

        {/* UPDATED: Descriptions with Title Fields */}
        <Box sx={{ gridColumn: "1 / -1" }}>
          <Typography variant="h6" sx={{ mb: 2, mt: 2 }}>
            Descriptions
          </Typography>
        </Box>

        {/* Main Description */}
        <Box sx={{ gridColumn: "1 / -1" }}>
          <LabeledInput
            id="main_description_title"
            label="Main Description Title"
          >
            <InputText
              id="main_description_title"
              name="main_description_title"
              value={formData.main_description_title}
              onChange={handleChange}
              style={{ width: "100%" }}
              placeholder="Enter main description title"
              disabled={loading}
            />
          </LabeledInput>
        </Box>
        <Box sx={{ gridColumn: "1 / -1" }}>
          <LabeledInput id="main_description" label="Main Description">
            <InputTextarea
              id="main_description"
              name="main_description"
              value={formData.main_description}
              onChange={handleChange}
              rows={3}
              style={{ width: "100%" }}
              placeholder="Enter the main description of your hotel..."
              disabled={loading}
            />
          </LabeledInput>
        </Box>

        {/* Technical Description */}
        <Box sx={{ gridColumn: "1 / -1" }}>
          <LabeledInput
            id="technical_description_title"
            label="Technical Description Title"
          >
            <InputText
              id="technical_description_title"
              name="technical_description_title"
              value={formData.technical_description_title}
              onChange={handleChange}
              style={{ width: "100%" }}
              placeholder="Enter technical description title"
              disabled={loading}
            />
          </LabeledInput>
        </Box>
        <Box sx={{ gridColumn: "1 / -1" }}>
          <LabeledInput
            id="technical_description"
            label="Technical Description"
          >
            <InputTextarea
              id="technical_description"
              name="technical_description"
              value={formData.technical_description}
              onChange={handleChange}
              rows={3}
              style={{ width: "100%" }}
              placeholder="Enter technical details and specifications..."
              disabled={loading}
            />
          </LabeledInput>
        </Box>

        {/* Accommodation Description */}
        <Box sx={{ gridColumn: "1 / -1" }}>
          <LabeledInput
            id="accom_description_title"
            label="Accommodation Description Title"
          >
            <InputText
              id="accom_description_title"
              name="accom_description_title"
              value={formData.accom_description_title}
              onChange={handleChange}
              style={{ width: "100%" }}
              placeholder="Enter accommodation description title"
              disabled={loading}
            />
          </LabeledInput>
        </Box>
        <Box sx={{ gridColumn: "1 / -1" }}>
          <LabeledInput
            id="accom_description"
            label="Accommodation Description"
          >
            <InputTextarea
              id="accom_description"
              name="accom_description"
              value={formData.accom_description}
              onChange={handleChange}
              rows={3}
              style={{ width: "100%" }}
              placeholder="Describe the accommodation facilities..."
              disabled={loading}
            />
          </LabeledInput>
        </Box>

        {/* Configuration Checkboxes - Full Width */}
        <Box sx={{ gridColumn: "1 / -1" }}>
          <Box
            sx={{
              display: "flex",
              gap: 3,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  name="h_isweb"
                  checked={formData.h_isweb}
                  onChange={handleChange}
                  disabled={loading}
                />
              }
              label="Is Web (Appears on B2B system)"
            />
            <FormControlLabel
              control={
                <Checkbox
                  name="h_ishotel"
                  checked={formData.h_ishotel}
                  onChange={handleChange}
                  disabled={loading}
                />
              }
              label="Is Hotel (Hotel vs Place)"
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );

  const renderSuccessStep = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 2 }}>
      <Box sx={{ textAlign: "center", py: 2 }}>
        <CheckCircleIcon sx={{ fontSize: 60, color: colors.success, mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Hotel Created Successfully!
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          {createdHotel?.HotelName} has been created.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          You can now add images to your hotel or finish the process.
        </Typography>
      </Box>
    </Box>
  );

  const renderImagesStep = () => (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Add Images to {createdHotel?.HotelName}
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Upload images for your hotel. You can set one as the main image and add
        multiple other images.
      </Typography>
      <HotelImageGallery
        mainImage={mainImage}
        otherImages={otherImages}
        onImagesChange={handleImagesChange}
      />
    </Box>
  );

  const renderFooter = () => {
    if (step === "form") {
      return (
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, p: 2 }}>
          <Button
            variant="outlined"
            startIcon={<PhotoCameraIcon />}
            onClick={handleCreateHotelWithImages}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : "Add Images"}
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateHotel}
            disabled={loading}
            sx={{ backgroundColor: colors.success }}
          >
            {loading ? <CircularProgress size={24} /> : "Create Hotel"}
          </Button>
        </Box>
      );
    }

    if (step === "success") {
      return (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
            p: 2,
          }}
        >
          <Button
            variant="outlined"
            onClick={handleFinish}
            disabled={imageLoading}
          >
            Finish
          </Button>
          <Button
            variant="contained"
            startIcon={<PhotoCameraIcon />}
            onClick={() => setStep("images")}
            disabled={imageLoading}
            sx={{ backgroundColor: colors.primary }}
          >
            Add Images
          </Button>
        </Box>
      );
    }

    if (step === "images") {
      return (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
            p: 2,
          }}
        >
          <Button
            variant="outlined"
            onClick={() => setStep("success")}
            disabled={imageLoading}
          >
            Back
          </Button>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="outlined"
              onClick={handleFinish}
              disabled={imageLoading}
            >
              Finish Without Images
            </Button>
            <Button
              variant="contained"
              startIcon={<PhotoCameraIcon />}
              onClick={handleUploadImages}
              disabled={
                imageLoading || (!mainImage && otherImages.length === 0)
              }
              sx={{ backgroundColor: colors.success }}
            >
              {imageLoading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Upload Images"
              )}
            </Button>
          </Box>
        </Box>
      );
    }

    return null;
  };

  if (formLoading) {
    return (
      <Dialog
        header="Create Hotel"
        visible={open}
        onHide={handleDialogClose}
        style={{ width: "80vw" }}
        breakpoints={{ "960px": "90vw", "640px": "95vw" }}
      >
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>Loading form data...</Typography>
        </Box>
      </Dialog>
    );
  }

  const getDialogHeader = () => {
    switch (step) {
      case "form":
        return "Create Hotel";
      case "success":
        return "Hotel Created";
      case "images":
        return "Add Hotel Images";
      default:
        return "Create Hotel";
    }
  };

  return (
    <Dialog
      header={getDialogHeader()}
      visible={open}
      onHide={handleDialogClose}
      style={{ width: "80vw" }}
      footer={renderFooter()}
      breakpoints={{ "960px": "90vw", "640px": "95vw" }}
    >
      {step === "form" && renderFormStep()}
      {step === "success" && renderSuccessStep()}
      {step === "images" && renderImagesStep()}
    </Dialog>
  );
};

export default CreateHotelDialog;
