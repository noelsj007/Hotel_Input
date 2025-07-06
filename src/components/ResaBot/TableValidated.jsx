/* eslint-disable react/prop-types */
import { Box, Typography, IconButton } from "@mui/material";
import { Collapse } from "antd";
import DeleteIcon from "@mui/icons-material/Delete";

const TableValidated = ({ validatedData, setValidatedData, setDeletedData }) => {

  const handleDeleteEntry = (entryIndex) => {
    setValidatedData(prev => {
      const updated = [...prev];
      const [removed] = updated.splice(entryIndex, 1);
      setDeletedData(deleted => [removed, ...deleted]);
      return updated;
    });
  };

  const items = validatedData.map((entry, index) => {
    const folder = entry.folder;
    const clientNames = folder.clients
      .map((c) => `${c.name} ${c.surName}`)
      .join(", ");

    return {
      key: `${index}`,
      label: `Reference No: ${folder.businessPartnerRef}`,
      children: (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            width: "100%",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 3 }}>
            <Typography variant="body2" sx={{ minWidth: 180 }}>
              <strong>Brand:</strong> {entry.brand}
            </Typography>
            <Typography variant="body2" sx={{ minWidth: 220 }}>
              <strong>Date:</strong> {folder.dateFrom} → {folder.dateTo}
            </Typography>
            <Typography variant="body2" sx={{ flexGrow: 1 }}>
              <strong>Clients:</strong> {clientNames}
            </Typography>
            <IconButton aria-label="Delete" onClick={() => handleDeleteEntry(index)}>
              <DeleteIcon sx={{ color: 'red' }} />
            </IconButton>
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

export default TableValidated;
