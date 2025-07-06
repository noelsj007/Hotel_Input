import { Tooltip } from "@mui/material";

export function findClosestDate(dateFrom, dateTo, targetDay, targetMonth) {
  const from = new Date(dateFrom);
  const to = new Date(dateTo);

  const possibleDates = [];

  const startYear = from.getFullYear();
  const endYear = to.getFullYear();

  for (let year = startYear; year <= endYear; year++) {
    const targetDate = new Date(year, targetMonth - 1, targetDay);

    if (
      targetDate.getDate() === targetDay &&
      targetDate.getMonth() === targetMonth - 1 &&
      targetDate >= from &&
      targetDate <= to
    ) {
      possibleDates.push(targetDate);
    }
  }

  if (possibleDates.length === 0) {
    return null;
  }

  return possibleDates.reduce((closest, current) => {
    const currentDiff = Math.abs(to - current);
    const closestDiff = Math.abs(to - closest);
    return currentDiff < closestDiff ? current : closest;
  });
}

export function showToast(toastRef, severity, summary, message) {
  if (toastRef && toastRef.current) {
    toastRef.current.show({
      severity,
      summary,
      detail: message,
      life: 3000,
    });
  }
}

export function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== "") {
    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === name + "=") {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

export function formatDate(dateStr) {
  const date = new Date(dateStr);
  if (isNaN(date)) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function de_formatDate(date) {
  if (!(date instanceof Date)) return null;

  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");

  return `${yyyy}-${mm}-${dd}`;
}

export function renderDescription(description, maxChar) {
  if (!description) return "-";

  const truncated =
    description.length > maxChar
      ? `${description.substring(0, maxChar)} ...`
      : description;

  return (
    <Tooltip title={description} arrow>
      {truncated}
    </Tooltip>
  );
}

export function formatPeriods(periods, format = "VALID") {
  if (format == "VALID") {
    return periods.map((period) => ({
      ValidFrom: de_formatDate(period.ValidFrom),
      ValidTo: de_formatDate(period.ValidTo),
    }));
  } else if (format == "DATE") {
    return periods.map((period) => ({
      ValidFrom: de_formatDate(period.dateFrom),
      ValidTo: de_formatDate(period.dateTo),
    }));
  } else {
    return null;
  }
}

export function handleLogout(navigate) {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
  navigate("/login");
}

export const safeParse = (key, fallback = {}, storage = localStorage) => {
  try {
    return JSON.parse(storage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};

export function formatDateWithDashes(dateStr) {
  const date = new Date(dateStr);
  if (isNaN(date)) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}
