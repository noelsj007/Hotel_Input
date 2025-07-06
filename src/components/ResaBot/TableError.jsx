/* eslint-disable react/prop-types */
import { useState } from "react";
import { Box, Typography, IconButton } from "@mui/material";

import { Dropdown } from "primereact/dropdown";

import { Collapse } from "antd";
import DoneIcon from "@mui/icons-material/Done";
import DeleteIcon from "@mui/icons-material/Delete";

import { colors } from "../../Const";

const TableError = ({
  setValidatedData,
  pendingData,
  setPendingData,
  setDeletedData,
  hotel,
  transfer,
}) => {
  const [errorValues, setErrorValues] = useState({});

  const handleHotelChange = (ref, type, hotelId) => {
    setPendingData((prev) =>
      prev.map((entry) => {
        if (entry.folder.businessPartnerRef !== ref) return entry;

        const updatedFolder =
          type === "from_hotel"
            ? { ...entry.folder, idHotel: hotelId }
            : entry.folder;

        return {
          ...entry,
          folder: updatedFolder,
          services: {
            ...entry.services,
            reservationTransfer: entry.services.reservationTransfer.map(
              (reservation) => {
                if (
                  type === "from_hotel" &&
                  reservation.transferType === "ARV"
                ) {
                  return { ...reservation, idLocationTo: hotelId };
                }
                if (type === "to_hotel" && reservation.transferType === "DEP") {
                  return { ...reservation, idLocationFrom: hotelId };
                }
                return reservation;
              }
            ),
          },
        };
      })
    );

    setErrorValues((prev) => ({
      ...prev,
      [`${ref}-${type}`]: hotelId,
    }));
  };

  const handleTransferChange = (ref, type, transferId) => {
    const [idTransferCategory, idVehicleType] = transferId.split("-");

    setPendingData((prev) =>
      prev.map((entry) => {
        if (entry.folder.businessPartnerRef !== ref) return entry;

        return {
          ...entry,
          services: {
            ...entry.services,
            reservationTransfer: entry.services.reservationTransfer.map(
              (reservation) => {
                if (
                  (type === "from_transfer" &&
                    reservation.transferType === "ARV") ||
                  (type === "to_transfer" && reservation.transferType === "DEP")
                ) {
                  return {
                    ...reservation,
                    idTransferCategory: Number(idTransferCategory),
                    idVehicleType: Number(idVehicleType),
                  };
                }
                return reservation;
              }
            ),
          },
        };
      })
    );

    setErrorValues((prev) => ({
      ...prev,
      [`${ref}-${type}`]: transferId,
    }));
  };

  const renderCorrectionField = (ref, err) => {
    const value = errorValues[`${ref}-${err}`] || "";

    const isHotel = err === "from_hotel" || err === "to_hotel";
    const isTransfer = err === "from_transfer" || err === "to_transfer";

    if (isHotel) {
      const label = err === "from_hotel" ? "Hotel Arrival" : "Hotel Departure";
      const hotelOptions = hotel.map((h) => ({
        label: h.h_name,
        value: h.id_hotel,
      }));

      return (
        <Box sx={{ minWidth: 200 }}>
          <Typography variant="caption">{label}</Typography>
          <Dropdown
            value={value}
            options={hotelOptions}
            onChange={(e) => handleHotelChange(ref, err, e.value)}
            placeholder="Select a Hotel"
            style={{ width: "100%" }}
            filter
          />
        </Box>
      );
    }

    if (isTransfer) {
      const label =
        err === "from_transfer" ? "Transfer Arrival" : "Transfer Departure";
      const transferOptions = transfer.map((t) => ({
        label: t.display_name,
        value: `${t.id_transfer_category}-${t.id_vehicle_type}`,
      }));

      return (
        <Box sx={{ minWidth: 200 }}>
          <Typography variant="caption">{label}</Typography>
          <Dropdown
            value={value}
            options={transferOptions}
            onChange={(e) => handleTransferChange(ref, err, e.value)}
            placeholder="Select a Transfer"
            style={{ width: "100%" }}
            filter
          />
        </Box>
      );
    }

    return null;
  };

  const handleDeleteEntry = (entryIndex) => {
    setPendingData((prev) => {
      const updated = [...prev];
      const [removed] = updated.splice(entryIndex, 1);
      setDeletedData((deleted) => [removed, ...deleted]);

      setErrorValues((prev) => {
        const updatedErrors = { ...prev };
        removed.error_trace.forEach((err) => {
          delete updatedErrors[`${removed.folder.businessPartnerRef}-${err}`];
        });
        return updatedErrors;
      });

      return updated;
    });
  };

  const handleValidateEntry = (entryIndex) => {
    setPendingData((prev) => {
      const updated = [...prev];
      const [removed] = updated.splice(entryIndex, 1);
      setValidatedData((validated) => [removed, ...validated]);

      setErrorValues((prev) => {
        const updatedErrors = { ...prev };
        removed.error_trace.forEach((err) => {
          delete updatedErrors[`${removed.folder.businessPartnerRef}-${err}`];
        });
        return updatedErrors;
      });

      return updated;
    });
  };

  const items = pendingData.map((entry, index) => {
    const folder = entry.folder;
    const ref = folder.businessPartnerRef;
    const clientNames = folder.clients
      .map((c) => `${c.name} ${c.surName}`)
      .join(", ");

    return {
      key: `${index}`,
      label: `Reference No: ${ref}`,
      children: (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            flexWrap: "wrap",
            width: "100%",
          }}
        >
          <Box
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <Typography variant="body2">
              <strong>Brand:</strong> {entry.brand}
            </Typography>
            <Typography variant="body2">
              <strong>Date:</strong> {folder.dateFrom} → {folder.dateTo}
            </Typography>
            <Typography variant="body2">
              <strong>Clients:</strong> {clientNames}
            </Typography>
            <IconButton
              aria-label="Validate"
              onClick={() => handleValidateEntry(index)}
            >
              <DoneIcon sx={{ color: colors.primary }} />
            </IconButton>
            <IconButton
              aria-label="Delete"
              onClick={() => handleDeleteEntry(index)}
            >
              <DeleteIcon sx={{ color: colors.alert }} />
            </IconButton>
          </Box>
          <Box>
            {entry.error_trace.map((err, i) => (
              <Box key={i} sx={{ mb: 1 }}>
                {renderCorrectionField(ref, err)}
              </Box>
            ))}
          </Box>
        </Box>
      ),
    };
  });

  return (
    <Box sx={{ p: 2 }}>
      <Collapse items={items} defaultActiveKey={["0"]} accordion size="large" />
    </Box>
  );
};

export default TableError;
