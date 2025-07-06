/* eslint-disable react/prop-types */
import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axiosInstance from "../../../AuthMidleware";
import {
  Box,
  FormControlLabel,
  Checkbox,
  Button,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Card,
  CardMedia,
  IconButton,
  Rating,
  Collapse,
  Dialog,
  DialogTitle,
  DialogContent,
  CardActions,
} from "@mui/material";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import { InputTextarea } from "primereact/inputtextarea";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import DeleteIcon from "@mui/icons-material/Delete";
import ImageIcon from "@mui/icons-material/Image";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import CloseIcon from "@mui/icons-material/Close";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";

import { colors } from "../../../Const";

// LabeledInput component for input fields with labels and error display
function LabeledInput({ label, error, children }) {
  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        {label}
      </Typography>
      {children}
      {error && (
        <Typography
          variant="caption"
          color="error"
          sx={{ mt: 0.5, display: "block" }}
        >
          {error}
        </Typography>
      )}
    </Box>
  );
}

// LabeledDropdown component for dropdown fields
function LabeledDropdown({
  id,
  label,
  value,
  options,
  onChange,
  loading,
  multi,
}) {
  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        {label}
      </Typography>
      {multi ? (
        <MultiSelect
          id={id}
          value={value}
          options={options}
          onChange={onChange}
          optionLabel="label"
          optionValue="value"
          display="chip"
          style={{ width: "100%" }}
          disabled={loading}
        />
      ) : (
        <Dropdown
          id={id}
          value={value}
          options={options}
          onChange={onChange}
          optionLabel="label"
          optionValue="value"
          placeholder="Select"
          style={{ width: "100%" }}
          disabled={loading}
        />
      )}
    </Box>
  );
}

const initialForm = {
  h_name: "",
  h_group: "",
  h_country: "",
  h_region: "",
  location: "",
  tag: [],
  other_amenities: [],
  main_description_title: "",
  main_description: "",
  technical_description_title: "",
  technical_description: "",
  accom_description_title: "",
  accom_description: "",
  description_card: "",
  h_addr: "",
  h_street: "",
  h_town: "",
  h_rating: 0,
  h_our_rating: 0,
  h_check_in: "",
  h_check_out: "",
  h_isweb: false,
  h_ishotel: false,
  latitude: "",
  longitude: "",
  h_plan_region: 1,
  active: 1,
  fini: 1,
  h_id_group: 1,
  trailer_status: 0,
  main_hotel_image: null,
  other_images: [],
  new_main_image: null,
  new_other_images: [],
};

function isFile(obj) {
  return obj instanceof File;
}

function getPlaceholderSrc(id, isMain) {
  const colorArr = [
    "#3498db",
    "#2ecc71",
    "#e74c3c",
    "#f1c40f",
    "#9b59b6",
    "#1abc9c",
    "#e67e22",
    "#34495e",
    "#7f8c8d",
    "#16a085",
  ];
  const bg = colorArr[id % colorArr.length];
  const text = isMain ? "Main Hotel Image" : "Image";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">
      <rect width="100%" height="100%" fill="${bg}" />
      <text x="50%" y="50%" font-family="Arial" font-size="16" fill="white"
            text-anchor="middle" dominant-baseline="middle">
        ${text}${id ? ` #${id}` : ""}
      </text>
    </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function normalizeImage(img) {
  if (isFile(img)) {
    return {
      file: img,
      url: URL.createObjectURL(img),
      isExisting: false,
      urlLoading: false,
    };
  }

  if (typeof img === "object" && img !== null) {
    const id = img.ImageId || img.id;
    const imageUrl = img.Image || img.url;

    if (id && imageUrl) {
      return {
        ImageId: id,
        id: id,
        url: imageUrl,
        Image: imageUrl,
        isExisting: true,
        urlLoading: false,
      };
    }
    if (imageUrl) {
      return {
        url: imageUrl,
        Image: imageUrl,
        isExisting: true,
        urlLoading: false,
      };
    }
  }

  if (typeof img === "number" || /^\d+$/.test(img)) {
    const id = +img;
    return {
      ImageId: id,
      id,
      url: getPlaceholderSrc(id, false),
      isExisting: true,
      urlLoading: true,
    };
  }

  if (typeof img === "string") {
    return { url: img, Image: img, isExisting: true, urlLoading: false };
  }

  return null;
}

export default function EditHotel() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hotelId = searchParams.get("HotelId");
  const toast = useRef(null);

  const [loading, setLoading] = useState(false);
  const [imageLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [hotel, setHotel] = useState(null);
  const [options, setOptions] = useState({
    h_group: [],
    h_country: [],
    h_region: [],
    location: [],
    tag: [],
    other_amenities: [],
  });
  const [formData, setFormData] = useState(initialForm);
  const [showImages, setShowImages] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [mainIndex, setMainIndex] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewSrc, setPreviewSrc] = useState("");
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const [hasImageChanges, setHasImageChanges] = useState(false);

  // Toast helper
  const showToast = (severity, summary, detail) =>
    toast.current?.show({ severity, summary, detail });

  // Fetch hotel data and form options
  useEffect(() => {
    if (!hotelId) {
      setError("Hotel ID is required");
      setPageLoading(false);
      return;
    }
    setPageLoading(true);
    Promise.all([
      axiosInstance.get(`/accom/Hotel?HotelId=${hotelId}`),
      axiosInstance.get("/accom/HotelForm"),
    ])
      .then(([hotelRes, formRes]) => {
        const hotelData = hotelRes.data?.hotel;

        setHotel(hotelData);
        setOptions({
          h_group: formRes.data?.form?.h_group?.options || [],
          h_country: formRes.data?.form?.h_country?.options || [],
          h_region: formRes.data?.form?.h_region?.options || [],
          location: formRes.data?.form?.location?.options || [],
          tag: formRes.data?.form?.tag?.options || [],
          other_amenities: formRes.data?.form?.other_amenities?.options || [],
        });

        // Process images with proper ImageId handling
        if (hotelData) {
          const processImages = (images) => {
            if (!Array.isArray(images)) return [];
            return images.map((img, index) => ({
              ...img,
              ImageId: img.ImageId,
              Image: img.Image,
              url: img.Image,
              isExisting: true,
              originalIndex: index,
            }));
          };

          const mainImage = hotelData.MainImage
            ? {
                ...hotelData.MainImage,
                ImageId: hotelData.MainImage.ImageId,
                Image: hotelData.MainImage.Image,
                url: hotelData.MainImage.Image,
                isExisting: true,
              }
            : null;

          const otherImages = processImages(hotelData.OtherImages || []);

          setFormData((prev) => ({
            ...prev,
            main_hotel_image: mainImage,
            other_images: otherImages,
          }));
        }
      })
      .catch((err) => {
        setError(
          err.response?.data?.error ||
            err.message ||
            "Failed to load hotel data"
        );
        showToast("error", "Error", "Failed to load hotel data");
      })
      .finally(() => setPageLoading(false));
  }, [hotelId]);

  // Set up gallery images
  useEffect(() => {
    const imgs = [];
    if (formData.main_hotel_image) {
      const normalized = normalizeImage(formData.main_hotel_image);
      if (normalized) imgs.push(normalized);
    }

    (formData.other_images || []).forEach((img) => {
      const normalized = normalizeImage(img);
      if (normalized) imgs.push(normalized);
    });

    setGalleryImages(imgs);
    setMainIndex(formData.main_hotel_image && imgs.length > 0 ? 0 : null);
  }, [formData.main_hotel_image, formData.other_images]);

  useEffect(
    () => () => {
      galleryImages.forEach(
        (img) => img.url?.startsWith("blob:") && URL.revokeObjectURL(img.url)
      );
    },
    [galleryImages]
  );

  // Add Images
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setFormData((prev) => ({
      ...prev,
      other_images: [...(prev.other_images || []), ...files],
      new_other_images: [...(prev.new_other_images || []), ...files],
    }));
    setHasImageChanges(true);
    showToast(
      "info",
      "Info",
      "New image(s) added - click 'Update Images' to save changes"
    );
  };

  // Remove Images with proper ImageId tracking
  const handleRemove = (idx) => {
    const imageToRemove = galleryImages[idx];

    const hasMainImage = formData.main_hotel_image !== null;
    const isRemovingMainImage = hasMainImage && idx === 0;

    if (isRemovingMainImage) {
      // Track main image for deletion if it has ImageId
      if (
        imageToRemove?.isExisting &&
        (imageToRemove.ImageId || imageToRemove.id)
      ) {
        const imageId = imageToRemove.ImageId || imageToRemove.id;
        setImagesToDelete((prev) => {
          const newArr = prev.includes(imageId) ? prev : [...prev, imageId];
          return newArr;
        });
      }
      setFormData((prev) => ({ ...prev, main_hotel_image: null }));
      setMainIndex(null);
    } else {
      // Removing an "other" image
      const otherImageIdx = hasMainImage ? idx - 1 : idx;
      if (
        otherImageIdx < 0 ||
        otherImageIdx >= (formData.other_images || []).length
      ) {
        return;
      }
      const removedImage = formData.other_images[otherImageIdx];
      // Track for deletion if it has ImageId
      if (
        removedImage &&
        (removedImage.ImageId || removedImage.id) &&
        removedImage.isExisting
      ) {
        const imageId = removedImage.ImageId || removedImage.id;
        setImagesToDelete((prev) => {
          const newArr = prev.includes(imageId) ? prev : [...prev, imageId];
          return newArr;
        });
      }
      setFormData((prev) => ({
        ...prev,
        other_images: prev.other_images.filter((_, i) => i !== otherImageIdx),
      }));
      // Update mainIndex if needed
      if (hasMainImage && idx < mainIndex) {
        setMainIndex(mainIndex - 1);
      }
    }
    // Clean up blob URL if it exists
    if (imageToRemove?.url?.startsWith("blob:")) {
      URL.revokeObjectURL(imageToRemove.url);
    }
    setHasImageChanges(true);
    showToast(
      "info",
      "Info",
      "Image removed - click 'Update Images' to save changes"
    );
  };

  // Set as Main
  const handleSetMain = (idx) => {
    if (idx === mainIndex) return; // Already main
    const currentMain = formData.main_hotel_image;
    const currentOthers = [...(formData.other_images || [])];
    const hasCurrentMain = currentMain !== null;
    if (hasCurrentMain) {
      if (idx === 0) {
        // Clicking on current main image - do nothing
        return;
      } else {
        // Moving an "other" image to main position
        const otherImageIdx = idx - 1;
        const newMainImage = currentOthers[otherImageIdx];
        const newOthers = currentOthers.filter((_, i) => i !== otherImageIdx);
        newOthers.unshift(currentMain);
        setFormData((prev) => ({
          ...prev,
          main_hotel_image: newMainImage,
          other_images: newOthers,
        }));
      }
    } else {
      // No current main image, so idx refers directly to other_images array
      const newMainImage = currentOthers[idx];
      const newOthers = currentOthers.filter((_, i) => i !== idx);
      setFormData((prev) => ({
        ...prev,
        main_hotel_image: newMainImage,
        other_images: newOthers,
      }));
    }
    setMainIndex(0); // Main image is always at index 0 in gallery
    setHasImageChanges(true);
    showToast(
      "info",
      "Info",
      "Image set as main - click 'Update Images' to save changes"
    );
  };

  // Populate form fields when hotel/options load
  useEffect(() => {
    if (!hotel) return;
    const getOpt = (arr, value, byLabel = false) =>
      arr?.find((opt) =>
        byLabel
          ? opt.label?.toLowerCase() === String(value).toLowerCase()
          : [opt.value, String(opt.value), parseInt(opt.value)].includes(value)
      )?.value || "";
    const tags = hotel.HotelTag?.map((tag) => tag.TagId) || [];
    const am = hotel.Amenities?.map((am) => am.AmenityId) || [];
    const ftime = (t) => (t?.length > 5 ? t.slice(0, 5) : t || "");
    setFormData((prev) => ({
      ...prev,
      h_name: hotel.HotelName || "",
      h_group: getOpt(options.h_group, hotel.HotelGroup, true),
      h_country:
        getOpt(options.h_country, hotel.HotelCountry, true) ||
        options.h_country[0]?.value ||
        "",
      h_region: getOpt(options.h_region, hotel.HotelRegion, true),
      location: getOpt(options.location, hotel.Location?.LocationId),
      tag: tags,
      other_amenities: am,
      main_description_title: hotel.MainDescription?.DescriptionTitle || "",
      main_description: hotel.MainDescription?.DescriptionText || "",
      technical_description_title:
        hotel.TechnicalDescription?.DescriptionTitle || "",
      technical_description: hotel.TechnicalDescription?.DescriptionText || "",
      accom_description_title: hotel.AccomDescription?.DescriptionTitle || "",
      accom_description: hotel.AccomDescription?.DescriptionText || "",
      description_card: hotel.CardDescription || "",
      h_addr: hotel.HotelAddress || "",
      h_street: hotel.HotelStreet || "",
      h_town: hotel.HotelTown || "",
      h_rating: hotel.HotelRating || 0,
      h_our_rating: hotel.HotelMtcoRating || 0,
      h_check_in: ftime(hotel.CheckIn),
      h_check_out: ftime(hotel.CheckOut),
      h_isweb: !!hotel.IsWeb,
      h_ishotel: !!hotel.IsHotel,
      latitude: hotel.HotelLatitude || "",
      longitude: hotel.HotelLongitude || "",
      h_plan_region: hotel.h_plan_region || 1,
      active: hotel.active ?? 1,
      fini: hotel.fini ?? 1,
      h_id_group: hotel.h_id_group || 1,
      trailer_status: hotel.trailer_status ?? 0,
    }));
  }, [hotel, options]);

  const updateForm = useCallback(
    (field, value) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (formErrors[field])
        setFormErrors((prev) => ({ ...prev, [field]: null }));
    },
    [formErrors]
  );
  const handleInput = (e) =>
    updateForm(
      e.target.name,
      e.target.type === "checkbox" ? e.target.checked : e.target.value
    );
  const handleDropdown = (e, name) => updateForm(name, e?.value ?? "");
  const handleMulti = (e, name) => updateForm(name, e?.value ?? []);
  const handleRating = (field) => (_, val) => updateForm(field, val ?? 0);

  // Validation
  const validate = () => {
    const err = {};
    if (!formData.h_name.trim()) err.h_name = "Hotel name is required";
    const timeRe = /^([01]?\d|2[0-3]):[0-5]\d$/;
    if (formData.h_check_in && !timeRe.test(formData.h_check_in))
      err.h_check_in = "Invalid time format";
    if (formData.h_check_out && !timeRe.test(formData.h_check_out))
      err.h_check_out = "Invalid time format";
    if (formData.latitude && isNaN(+formData.latitude))
      err.latitude = "Must be numeric";
    if (formData.longitude && isNaN(+formData.longitude))
      err.longitude = "Must be numeric";
    setFormErrors(err);
    if (Object.values(err)[0]) {
      showToast("error", "Validation Error", Object.values(err)[0]);
      return false;
    }
    return true;
  };

  // Hotel Data Update Function (without images)
  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    setError("");
    try {
      let payload = { ...formData };
      // Helper function to get image database ID
      const getImageDbId = (image) => {
        if (!image) return null;
        if (image.ImageId) return image.ImageId;
        if (image.id) return image.id;
        if (typeof image === "number") return image;
        return null;
      };
      // Get existing image IDs only (no new file uploads in this function)
      const existingImages = (payload.other_images || []).filter(
        (img) => !(img instanceof File)
      );
      const existingImageIds = existingImages
        .map((img) => getImageDbId(img))
        .filter((id) => id !== null);
      // Get main image ID if it exists and is not a new file
      const mainImageId = !(payload.main_hotel_image instanceof File)
        ? getImageDbId(payload.main_hotel_image)
        : null;

      // Prepare PUT payload for hotel data update (JSON only)
      const putPayload = {
        h_name: payload.h_name,
        h_group: payload.h_group,
        h_addr: payload.h_addr,
        h_street: payload.h_street,
        h_town: payload.h_town,
        h_rating: payload.h_rating,
        h_our_rating: payload.h_our_rating,
        h_check_in: payload.h_check_in,
        h_check_out: payload.h_check_out,
        h_plan_region: payload.h_plan_region,
        active: payload.active,
        fini: payload.fini,
        h_id_group: payload.h_id_group,
        trailer_status: payload.trailer_status,
        description_card: payload.description_card,
        latitude: payload.latitude ? +payload.latitude : undefined,
        longitude: payload.longitude ? +payload.longitude : undefined,
        h_ishotel: +!!payload.h_ishotel,
        h_isweb: +!!payload.h_isweb,
        // Relationships
        tag_ids: payload.tag,
        other_amenities_ids: payload.other_amenities,
        location_id: payload.location,
        h_id_country: payload.h_country,
        // Only include image references if they exist and are not new files
        ...(mainImageId && { main_hotel_image_id: mainImageId }),
        ...(existingImageIds.length > 0 && {
          other_images_ids: existingImageIds,
        }),
      };
      // Description fields with titles
      if (payload.main_description?.trim()) {
        putPayload.main_description_title =
          payload.main_description_title?.trim() || "Main Description";
        putPayload.main_description_text = payload.main_description.trim();
      }
      if (payload.technical_description?.trim()) {
        putPayload.technical_description_title =
          payload.technical_description_title?.trim() ||
          "Technical Description";
        putPayload.technical_description_text =
          payload.technical_description.trim();
      }
      if (payload.accom_description?.trim()) {
        putPayload.accom_description_title =
          payload.accom_description_title?.trim() ||
          "Accommodation Description";
        putPayload.accom_description_text = payload.accom_description.trim();
      }
      // Clean up empty/null values
      Object.keys(putPayload).forEach((k) => {
        if (
          putPayload[k] === "" ||
          putPayload[k] === null ||
          putPayload[k] === undefined
        ) {
          delete putPayload[k];
        }
      });
      // PUT hotel data update (JSON)
      await axiosInstance.put(`/accom/Hotel?HotelId=${hotelId}`, putPayload, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      showToast(
        "success",
        "Success",
        `Hotel "${formData.h_name}" data updated successfully`
      );
      setTimeout(() => navigate("/HotelManagement"), 1200);
    } catch (error) {
      setError(
        error.response?.data?.error ||
          error.message ||
          "Unable to update hotel."
      );
      showToast("error", "Error", error.response?.data?.error || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Image update function
  const handleUpdateImages = async () => {
    setError("");
    setLoading(false);
    try {
      // Prepare FormData for images
      const form = new FormData();
      // Add new main image if it's a File
      if (formData.main_hotel_image instanceof File) {
        form.append("main_hotel_image", formData.main_hotel_image);
      }
      // Add new other images
      (formData.other_images || []).forEach((img) => {
        if (img instanceof File) {
          form.append("other_images", img);
        }
      });
      // Add images to delete
      if (imagesToDelete.length > 0) {
        imagesToDelete.forEach((id) => form.append("images_to_delete", id));
      }
      // Add main image id if not a File
      if (
        formData.main_hotel_image &&
        !(formData.main_hotel_image instanceof File)
      ) {
        const id =
          formData.main_hotel_image.ImageId || formData.main_hotel_image.id;
        if (id) form.append("main_hotel_image_id", id);
      }
      // Add other image ids if not Files
      (formData.other_images || []).forEach((img) => {
        if (!(img instanceof File) && (img.ImageId || img.id)) {
          form.append("other_images_ids", img.ImageId || img.id);
        }
      });
      // Send request
      await axiosInstance.put(`/accom/Hotel/Images?HotelId=${hotelId}`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      showToast("success", "Success", "Images updated successfully");
      setHasImageChanges(false);
      setImagesToDelete([]);
      // Optionally, reload hotel data to reflect changes
      // window.location.reload();
    } catch (error) {
      setError(
        error.response?.data?.error ||
          error.message ||
          "Unable to update images."
      );
      showToast("error", "Error", error.response?.data?.error || error.message);
    }
  };

  // --- Render ---
  if (pageLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading hotel data...</Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ m: 3 }}>
      <Toast ref={toast} />
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Typography variant="h4">Edit Hotel</Typography>
        {!!hotel?.HotelName && (
          <Typography
            variant="subtitle1"
            sx={{ ml: 5, mt: 1, color: colors.secondary }}
          >
            {hotel.HotelName}
          </Typography>
        )}
        <Typography
          variant="subtitle2"
          sx={{
            ml: 3,
            mt: 1,
            color: colors.unable,
            fontWeight: 600,
            fontSize: 20,
          }}
        >
          - {hotelId || "N/A"}
        </Typography>
        <Box sx={{ ml: "auto", display: "flex", gap: 2 }}>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={loading}
            sx={{ backgroundColor: colors.success }}
          >
            {loading ? <CircularProgress size={24} /> : "Update Hotel Data"}
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 3 }}>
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
          <LabeledInput
            id="h_name"
            label="Hotel Name *"
            error={formErrors.h_name}
          >
            <InputText
              id="h_name"
              name="h_name"
              value={formData.h_name}
              onChange={handleInput}
              style={{ width: "100%" }}
              className={formErrors.h_name ? "p-invalid" : ""}
              disabled={loading}
            />
          </LabeledInput>
          <LabeledDropdown
            id="h_group"
            label="Group"
            value={formData.h_group}
            options={options.h_group}
            onChange={(e) => handleDropdown(e, "h_group")}
            loading={loading}
          />
          <LabeledDropdown
            id="h_country"
            label="Country"
            value={formData.h_country}
            options={options.h_country}
            onChange={(e) => handleDropdown(e, "h_country")}
            loading={loading}
          />
          <LabeledDropdown
            id="h_region"
            label="Region"
            value={formData.h_region}
            options={options.h_region}
            onChange={(e) => handleDropdown(e, "h_region")}
            loading={loading}
          />
          <LabeledDropdown
            id="location"
            label="Location"
            value={formData.location}
            options={options.location}
            onChange={(e) => handleDropdown(e, "location")}
            loading={loading}
          />
          <LabeledInput id="h_addr" label="Address">
            <InputText
              id="h_addr"
              name="h_addr"
              value={formData.h_addr}
              onChange={handleInput}
              style={{ width: "100%" }}
              disabled={loading}
            />
          </LabeledInput>
          <LabeledInput id="h_street" label="Street">
            <InputText
              id="h_street"
              name="h_street"
              value={formData.h_street}
              onChange={handleInput}
              style={{ width: "100%" }}
              disabled={loading}
            />
          </LabeledInput>
          <LabeledInput id="h_town" label="Town">
            <InputText
              id="h_town"
              name="h_town"
              value={formData.h_town}
              onChange={handleInput}
              style={{ width: "100%" }}
              disabled={loading}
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
              onChange={handleInput}
              style={{ width: "100%" }}
              className={formErrors.latitude ? "p-invalid" : ""}
              disabled={loading}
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
              onChange={handleInput}
              style={{ width: "100%" }}
              className={formErrors.longitude ? "p-invalid" : ""}
              disabled={loading}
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
              onChange={handleInput}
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
              onChange={handleInput}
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
              onChange={handleRating("h_rating")}
              disabled={loading}
              size="large"
            />
          </LabeledInput>
          <LabeledInput id="h_our_rating" label="Our Rating">
            <Rating
              value={formData.h_our_rating}
              precision={0.5}
              onChange={handleRating("h_our_rating")}
              disabled={loading}
              size="large"
            />
          </LabeledInput>
          <Box sx={{ gridColumn: "1 / -1" }}>
            <LabeledDropdown
              id="tag"
              label="Tags"
              value={formData.tag}
              options={options.tag}
              onChange={(e) => handleMulti(e, "tag")}
              loading={loading}
              multi
            />
          </Box>
          <Box sx={{ gridColumn: "1 / -1" }}>
            <LabeledDropdown
              id="other_amenities"
              label="Other Amenities"
              value={formData.other_amenities}
              options={options.other_amenities}
              onChange={(e) => handleMulti(e, "other_amenities")}
              loading={loading}
              multi
            />
          </Box>

          {/* ---- MAIN DESCRIPTION ---- */}
          <Box sx={{ gridColumn: "1 / -1" }}>
            <LabeledInput
              id="main_description_title"
              label="Main Description Title"
            >
              <InputText
                id="main_description_title"
                name="main_description_title"
                value={formData.main_description_title}
                onChange={handleInput}
                style={{ width: "100%" }}
                disabled={loading}
                placeholder="e.g. Paradise in the North"
              />
            </LabeledInput>
            <LabeledInput id="main_description" label="Main Description">
              <InputTextarea
                id="main_description"
                name="main_description"
                value={formData.main_description}
                onChange={handleInput}
                rows={5}
                style={{ width: "100%" }}
                disabled={loading}
              />
            </LabeledInput>
          </Box>

          {/* ---- TECHNICAL DESCRIPTION ---- */}
          <Box sx={{ gridColumn: "1 / -1" }}>
            <LabeledInput
              id="technical_description_title"
              label="Technical Description Title"
            >
              <InputText
                id="technical_description_title"
                name="technical_description_title"
                value={formData.technical_description_title}
                onChange={handleInput}
                style={{ width: "100%" }}
                disabled={loading}
                placeholder="e.g. Resort Amenities Overview"
              />
            </LabeledInput>
            <LabeledInput
              id="technical_description"
              label="Technical Description"
            >
              <InputTextarea
                id="technical_description"
                name="technical_description"
                value={formData.technical_description}
                onChange={handleInput}
                rows={5}
                style={{ width: "100%" }}
                disabled={loading}
              />
            </LabeledInput>
          </Box>

          {/* ---- ACCOM DESCRIPTION ---- */}
          <Box sx={{ gridColumn: "1 / -1" }}>
            <LabeledInput
              id="accom_description_title"
              label="Accommodation Description Title"
            >
              <InputText
                id="accom_description_title"
                name="accom_description_title"
                value={formData.accom_description_title}
                onChange={handleInput}
                style={{ width: "100%" }}
                disabled={loading}
                placeholder="e.g. Suites & Villas"
              />
            </LabeledInput>
            <LabeledInput
              id="accom_description"
              label="Accommodation Description"
            >
              <InputTextarea
                id="accom_description"
                name="accom_description"
                value={formData.accom_description}
                onChange={handleInput}
                rows={5}
                style={{ width: "100%" }}
                disabled={loading}
              />
            </LabeledInput>
          </Box>

          <Box sx={{ gridColumn: "1 / -1" }}>
            <LabeledInput id="description_card" label="Description Card">
              <InputTextarea
                id="description_card"
                name="description_card"
                value={formData.description_card}
                onChange={handleInput}
                rows={2}
                style={{ width: "100%" }}
                disabled={loading}
              />
            </LabeledInput>
          </Box>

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
                    onChange={handleInput}
                    disabled={loading}
                  />
                }
                label="Is Web"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="h_ishotel"
                    checked={formData.h_ishotel}
                    onChange={handleInput}
                    disabled={loading}
                  />
                }
                label="Is Hotel"
              />
            </Box>
          </Box>
        </Box>

        {/* Images Section */}
        <Box sx={{ mt: 4, pt: 3, borderTop: "1px solid #e0e0e0" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Button
              onClick={() => setShowImages((prev) => !prev)}
              startIcon={<ImageIcon />}
              endIcon={showImages ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              variant="outlined"
              sx={{
                borderColor: colors.primary,
                color: colors.primary,
                "&:hover": {
                  borderColor: colors.secondary,
                  backgroundColor: "rgba(0,0,0,0.04)",
                },
              }}
            >
              {showImages ? "Hide Hotel Images" : "Show Hotel Images"}
            </Button>

            {/* Image Change Indicator and Update Button */}
            {hasImageChanges && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                  variant="body2"
                  color="warning.main"
                  sx={{ fontStyle: "italic" }}
                >
                  Unsaved image changes
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<PhotoCameraIcon />}
                  onClick={handleUpdateImages}
                  disabled={imageLoading}
                  sx={{
                    backgroundColor: colors.warning,
                    "&:hover": {
                      backgroundColor: colors.secondary,
                    },
                  }}
                >
                  {imageLoading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    "Update Images"
                  )}
                </Button>
              </Box>
            )}
          </Box>

          <Collapse in={showImages}>
            <Box sx={{ mt: 2 }}>
              <Typography
                variant="h6"
                sx={{ mb: 2, display: "flex", alignItems: "center" }}
              >
                <ImageIcon sx={{ mr: 1 }} /> Hotel Images
              </Typography>

              <Box
                sx={{ display: "flex", justifyContent: "flex-start", mb: 2 }}
              >
                <Button
                  variant="outlined"
                  startIcon={<AddPhotoAlternateIcon />}
                  component="label"
                  disabled={imageLoading}
                >
                  Add Images
                  <input
                    hidden
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileSelect}
                  />
                </Button>
              </Box>

              {(hasImageChanges || imagesToDelete.length > 0) && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  You have unsaved image changes. Click &quot;Update
                  Images&quot; to save them.
                </Alert>
              )}

              {galleryImages.length === 0 ? (
                <Typography color="text.secondary">No images.</Typography>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 3,
                    flexDirection: { xs: "column", sm: "row" },
                  }}
                >
                  {galleryImages.map((img, idx) => {
                    const isMain = idx === mainIndex;
                    return (
                      <Box
                        key={idx}
                        sx={{
                          flex: "1 1 240px",
                          maxWidth: 300,
                          minWidth: 200,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "stretch",
                        }}
                      >
                        <Card
                          sx={{
                            border: isMain ? "2px solid #1976d2" : "none",
                            boxShadow: isMain
                              ? "0 0 8px rgba(25,118,210,0.5)"
                              : "none",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                          }}
                        >
                          <Box sx={{ position: "relative" }}>
                            <CardMedia
                              component="img"
                              height="140"
                              image={img.url}
                              alt={`Hotel image ${idx + 1}`}
                              sx={{
                                objectFit: "contain",
                                backgroundColor: "#f5f5f5",
                              }}
                            />
                            <IconButton
                              size="small"
                              onClick={() => {
                                setPreviewSrc(img.url);
                                setPreviewOpen(true);
                              }}
                              sx={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                                backgroundColor: "rgba(255,255,255,0.7)",
                              }}
                            >
                              <FullscreenIcon
                                fontSize="small"
                                color="primary"
                              />
                            </IconButton>
                            {/* New/Existing indicator */}
                            {!img.isExisting && (
                              <Box
                                sx={{
                                  position: "absolute",
                                  top: 8,
                                  left: 8,
                                  backgroundColor: "rgba(76, 175, 80, 0.9)",
                                  color: "white",
                                  padding: "2px 6px",
                                  borderRadius: 1,
                                  fontSize: "0.75rem",
                                }}
                              >
                                New
                              </Box>
                            )}
                          </Box>
                          <CardActions
                            sx={{ justifyContent: "space-between", p: 1 }}
                          >
                            <IconButton
                              onClick={() => handleRemove(idx)}
                              disabled={imageLoading}
                            >
                              <DeleteIcon fontSize="small" color="error" />
                            </IconButton>
                            <Button
                              size="small"
                              variant={isMain ? "contained" : "outlined"}
                              onClick={() => handleSetMain(idx)}
                              disabled={isMain || imageLoading}
                            >
                              {isMain ? "Main" : "Set as Main"}
                            </Button>
                          </CardActions>
                        </Card>
                      </Box>
                    );
                  })}
                </Box>
              )}
              <Dialog
                open={previewOpen}
                onClose={() => setPreviewOpen(false)}
                fullWidth
                maxWidth="lg"
              >
                <DialogTitle
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  Preview
                  <IconButton onClick={() => setPreviewOpen(false)}>
                    <CloseIcon />
                  </IconButton>
                </DialogTitle>
                <DialogContent sx={{ textAlign: "center", minHeight: "60vh" }}>
                  {previewSrc && (
                    <img
                      src={previewSrc}
                      alt="Full preview"
                      style={{ maxWidth: "100%", maxHeight: "80vh" }}
                    />
                  )}
                </DialogContent>
              </Dialog>
            </Box>
          </Collapse>
        </Box>
      </Paper>
    </Box>
  );
}
