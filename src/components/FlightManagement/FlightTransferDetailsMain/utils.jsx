// utils.js - Utilities for flight components

// Theme colors
export const primaryColor = "#1976d2";
export const tableHeaderColor = primaryColor;

// Date formatting
export const formatDisplayDate = (dateString) => {
  if (!dateString || typeof dateString !== "string") return dateString;

  try {
    const dateParts = dateString.split("-");
    if (dateParts.length !== 3) return dateString;

    return `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;
  } catch (error) {
    console.error("Error formatting date:", error);
    return dateString;
  }
};

// Sorting and filtering
export const getDisplayTypeForTransfer = (transferType) => {
  return transferType === "ARV"
    ? "Arrival"
    : transferType === "DPT"
    ? "Departure"
    : transferType;
};

export const getSortFunction = (key, direction) => {
  return (a, b) => {
    if (key === "transferType") {
      const aValue = getDisplayTypeForTransfer(a[key]);
      const bValue = getDisplayTypeForTransfer(b[key]);

      if (aValue < bValue) {
        return direction === "ascending" ? -1 : 1;
      }
      if (aValue > bValue) {
        return direction === "ascending" ? 1 : -1;
      }
      return 0;
    }

    if (key === "date") {
      const aDate = a[key] ? new Date(a[key]) : null;
      const bDate = b[key] ? new Date(b[key]) : null;

      if (!aDate) return direction === "ascending" ? -1 : 1;
      if (!bDate) return direction === "ascending" ? 1 : -1;

      if (aDate < bDate) {
        return direction === "ascending" ? -1 : 1;
      }
      if (aDate > bDate) {
        return direction === "ascending" ? 1 : -1;
      }
      return 0;
    }

    // Default sorting for other keys
    if (!a[key]) return direction === "ascending" ? -1 : 1;
    if (!b[key]) return direction === "ascending" ? 1 : -1;

    if (a[key] < b[key]) {
      return direction === "ascending" ? -1 : 1;
    }
    if (a[key] > b[key]) {
      return direction === "ascending" ? 1 : -1;
    }
    return 0;
  };
};

// Filter function
export const applyFilters = (data, filters, formatDisplayDate) => {
  return data.filter((item) => {
    return Object.keys(filters).every((key) => {
      if (!filters[key]) return true;

      const filterValue = filters[key].toLowerCase();

      if (key === "date") {
        const formattedDate = formatDisplayDate(item[key]);
        return formattedDate.toLowerCase().includes(filterValue);
      }

      if (key === "transferType") {
        const displayType = getDisplayTypeForTransfer(item[key]);
        return displayType.toLowerCase().includes(filterValue);
      }

      return item[key]
        ? item[key].toString().toLowerCase().includes(filterValue)
        : false;
    });
  });
};
