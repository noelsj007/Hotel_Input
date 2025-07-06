/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from "react";
import {
  Box,
  Button,
  Typography,
  IconButton,
  Grid,
  Card,
  CardMedia,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import CloseIcon from "@mui/icons-material/Close";

/* -------------------------------------------------------------
 * helpers
 * ----------------------------------------------------------- */
const isFile = (obj) => obj instanceof File;

const getPlaceholderSrc = (id, isMain) => {
  const colors = [
    "#3498db", "#2ecc71", "#e74c3c", "#f1c40f", "#9b59b6",
    "#1abc9c", "#e67e22", "#34495e", "#7f8c8d", "#16a085",
  ];
  const bg   = colors[id % colors.length];
  const text = isMain ? "Main Hotel Image" : "Image";
  const svg  = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">
      <rect width="100%" height="100%" fill="${bg}" />
      <text x="50%" y="50%" font-family="Arial" font-size="16" fill="white"
            text-anchor="middle" dominant-baseline="middle">
        ${text}${id ? ` #${id}` : ""}
      </text>
    </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const normalizeImage = (img) => {
  if (isFile(img))
    return {
      file: img,
      url: URL.createObjectURL(img),
      isExisting: false,
      urlLoading: false,
    };

  if (typeof img === "object" && img !== null) {
    const id = img.id || img.id_hotel_image;
    if (id)
      return {
        id,
        url: img.url || getPlaceholderSrc(id, false),
        isExisting: true,
        urlLoading: !img.url,
      };
    if (img.url) return { url: img.url, isExisting: true, urlLoading: false };
  }

  if (typeof img === "number" || /^\d+$/.test(img)) {
    const id = +img;
    return {
      id,
      url: getPlaceholderSrc(id, false),
      isExisting: true,
      urlLoading: true,
    };
  }

  if (typeof img === "string")
    return { url: img, isExisting: true, urlLoading: false };

  return null;
};

/* -------------------------------------------------------------
 * component
 * ----------------------------------------------------------- */
const HotelImageGallery = ({ mainImage, otherImages, onImagesChange }) => {
  /* ---------- state ---------- */
  const [images, setImages] = useState(() => {
    const initial = [];
    if (mainImage) initial.push(normalizeImage(mainImage));
    (otherImages || []).forEach((o) => initial.push(normalizeImage(o)));
    return initial.filter(Boolean);
  });

  const [mainIndex, setMainIndex] = useState(images.length ? 0 : null);
  // const [loading, setLoading]     = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewSrc, setPreviewSrc]   = useState("");

  const syncingRef   = useRef(false);
  const prevPropsRef = useRef({ mainImage, otherImages });

  /* ---------- sync when props change ---------- */
  useEffect(() => {
    const prev = prevPropsRef.current;
    if (
      prev.mainImage === mainImage &&
      JSON.stringify(prev.otherImages) === JSON.stringify(otherImages)
    )
      return;

    prevPropsRef.current = { mainImage, otherImages };

    const next = [];
    if (mainImage) next.push(normalizeImage(mainImage));
    (otherImages || []).forEach((o) => next.push(normalizeImage(o)));
    setImages(next.filter(Boolean));
    setMainIndex(next.length ? 0 : null);
  }, [mainImage, otherImages]);

  /* ---------- mark placeholder URLs as loaded ---------- */
  useEffect(() => {
    if (!images.some((i) => i.isExisting && i.urlLoading)) return;
    setImages((prev) =>
      prev.map((img) => (img.urlLoading ? { ...img, urlLoading: false } : img))
    );
  }, [images]);

  /* ---------- notify parent ---------- */
  useEffect(() => {
    if (syncingRef.current) return;

    const mainObj   = mainIndex != null ? images[mainIndex] : null;
    const mainOut   = mainObj
      ? mainObj.isExisting
        ? { id: mainObj.id, url: mainObj.url }
        : mainObj.file
      : null;

    const othersOut = images
      .filter((_, i) => i !== mainIndex)
      .map((img) => (img.isExisting ? { id: img.id, url: img.url } : img.file));

    onImagesChange(mainOut, othersOut);

    syncingRef.current = true;
    setTimeout(() => (syncingRef.current = false), 0);
  }, [images, mainIndex, onImagesChange]);          //  ← onImagesChange added

  /* ---------- clean blob URLs ---------- */
  useEffect(
    () => () => {
      images.forEach(
        (img) => img.url?.startsWith("blob:") && URL.revokeObjectURL(img.url)
      );
    },
    [images]
  );

  /* ---------- handlers ---------- */
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setImages((prev) => [...prev, ...files.map(normalizeImage)]);
    if (images.length === 0) setMainIndex(0);
  };

  const handleRemove = (idx) =>
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (idx === mainIndex) setMainIndex(next.length ? 0 : null);
      else if (idx < mainIndex) setMainIndex((m) => (m != null ? m - 1 : m));
      return next;
    });

  /* ---------- UI ---------- */
  return (
    <Box>
      {/* add‑image button */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
        <Button
          variant="outlined"
          startIcon={<AddPhotoAlternateIcon />}
          component="label"
        >
          Add Images
          <input hidden type="file" accept="image/*" multiple onChange={handleFileSelect} />
        </Button>
      </Box>

      {/* {loading && (
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <CircularProgress size={24} />
          <Typography sx={{ ml: 2 }}>Loading images…</Typography>
        </Box>
      )} */}
      {images.length === 0 ? (
        <Typography color="text.secondary">No images.</Typography>
      ) : (
        <Grid container spacing={2}>
          {images.map((img, idx) => {
            const isMain = idx === mainIndex;
            return (
              <Grid key={idx} item xs={12} sm={6} md={4}>
                <Card
                  sx={{
                    border: isMain ? "2px solid #1976d2" : "none",
                    boxShadow: isMain ? "0 0 8px rgba(25,118,210,0.5)" : "none",
                  }}
                >
                  <Box sx={{ position: "relative" }}>
                    <CardMedia
                      component="img"
                      height="140"
                      image={img.url}
                      alt={`Hotel image ${idx + 1}`}
                      sx={{ objectFit: "contain", backgroundColor: "#f5f5f5" }}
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
                      <FullscreenIcon fontSize="small" color="primary" />
                    </IconButton>
                  </Box>
                  <CardActions sx={{ justifyContent: "space-between", p: 1 }}>
                    <IconButton onClick={() => handleRemove(idx)}>
                      <DeleteIcon fontSize="small" color="error" />
                    </IconButton>
                    <Button
                      size="small"
                      variant={isMain ? "contained" : "outlined"}
                      onClick={() => setMainIndex(idx)}
                      disabled={isMain}
                    >
                      {isMain ? "Main" : "Set as Main"}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* preview dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} fullWidth maxWidth="lg">
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
  );
};

export default HotelImageGallery;
