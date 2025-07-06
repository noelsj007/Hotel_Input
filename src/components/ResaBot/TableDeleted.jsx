/* eslint-disable react/prop-types */
import { Box, Typography} from "@mui/material";
import { Collapse } from "antd";

const TableDeleted = ({ deletedData }) => {

  const items = deletedData.map((entry, index) => {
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
            gap: 2,
            flexWrap: "wrap",
            width: "100%",
          }}
        >
          <Box sx={{ display: "flex", gap: 2 }}>
            <Typography variant="body2">
              <strong>Brand:</strong> {entry.brand}
            </Typography>
            <Typography variant="body2">
              <strong>Date:</strong> {folder.dateFrom} → {folder.dateTo}
            </Typography>
            <Typography variant="body2">
              <strong>Clients:</strong> {clientNames}
            </Typography>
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

export default TableDeleted;
