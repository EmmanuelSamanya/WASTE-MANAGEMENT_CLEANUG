"use server";

import axios, { AxiosError } from "axios";
import { cookies } from "next/headers";
import { User } from "../../context/auth-context";
import { ReportFormData } from "@/components/contact-form";
import { Report, Role, Setting } from "./types";

const authenticateServerSide = async (
  access: string,
  refresh: string,
  user: object
) => {
  const cookiesStore = await cookies();
  cookiesStore.set("at", access, { httpOnly: true });
  cookiesStore.set("rt", refresh, { httpOnly: true });
  cookiesStore.set("u", JSON.stringify(user));
};

export const login = async ({
  username,
  password,
}: {
  username: string;
  password: string;
}) => {
  try {
    const res = await axios.post("http://127.0.0.1:8000/accounts/login/", {
      username,
      password,
    });
    // Handle token
    const { refresh, access, user } = res.data;
    await authenticateServerSide(access, refresh, user);

    return { user: user };
  } catch (error) {
    return {
      error: {
        error: "Invalid credentials",
        body: (error as AxiosError)?.response?.data,
      },
    };
  }
};

export const register = async ({
  username,
  phone,
  email,
  password,
}: {
  username: string;
  email: string;
  phone: string;
  password: string;
}) => {
  try {
    const res = await axios.post("http://127.0.0.1:8000/accounts/register/", {
      username,
      email,
      password,
      phone
    });

    // Handle token
    const { refresh, access, user } = res.data;
    await authenticateServerSide(access, refresh, user);

    return { user };
  } catch (error) {
    return {
      error: {
        message: "Registration failed",
        body: (error as AxiosError)?.response?.data,
      },
    };
  }
};

export const getUser = async () => {
  const cookiesStore = cookies();

  const user = (await cookiesStore).get("u");
  if (!user) {
    return null;
  }
  return JSON.parse(user.value) as User | null;
};

export const logout = async () => {
  const cookiesStore = await cookies();
  cookiesStore.delete("at");
  cookiesStore.delete("rt");
  cookiesStore.delete("u");
};

interface FormState {
  success: boolean;
  message: string;
  errors?: string[];
}

export async function handleFormSubmission(
  data: ReportFormData
): Promise<FormState> {
  const formData = new FormData();
  formData.append("email", data.email);
  formData.append("name", data.name);
  formData.append("description", data.description);
  formData.append("location", data.location);
  formData.append("coordinates", JSON.stringify(data.coordinates));
  if (data.photo) {
    console.log(data.photo);
    formData.append("photo", data.photo[0]);
  }
  try {
    const token = (await cookies()).get("at")?.value;
    const res = await axios.post(
      "http://127.0.0.1:8000/api/waste/reports/",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );
    console.log(res);

    return {
      success: true,
      message: "Thank you! Your message has been sent successfully.",
    };
  } catch (error) {
    console.log((error as AxiosError).response?.data ?? error);
    return {
      success: false,
      message: "Upload failed",
      errors: Array.isArray((error as AxiosError)?.response?.data)
        ? ((error as AxiosError)?.response?.data as string[])
        : undefined,
    };
  }
}

export async function handleReportSubmission(data: {
  description: string;
  photo?: any;
  assignment: string;
}): Promise<FormState> {
  const formData = new FormData();
  formData.append("description", data.description);
  formData.append("assignment", data.assignment);
  if (data.photo) {
    formData.append("photo", data.photo[0]);
  }
  try {
    const token = (await cookies()).get("at")?.value;
    const res = await axios.post(
      "http://127.0.0.1:8000/api/waste/assignment-report/",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return {
      success: true,
      message: "Thank you! Your message has been sent successfully.",
    };
  } catch (error) {
    console.log((error as AxiosError).response?.data ?? error);
    return {
      success: false,
      message: "Upload failed",
      errors: Array.isArray((error as AxiosError)?.response?.data)
        ? ((error as AxiosError)?.response?.data as string[])
        : undefined,
    };
  }
}

export const fetchReports = async () => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;

  try {
    const res = await axios.get("http://127.0.0.1:8000/api/waste/reports/", {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    return { reports: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unknown error occurred",
    };
  }
};

export const fetchReport = async (reportID: string) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;

  try {
    const res = await axios.get(
      `http://127.0.0.1:8000/api/waste/reports/${reportID}/`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return { report: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const fetchFeedback = async (reportID: string) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;

  try {
    const res = await axios.get(
      `http://127.0.0.1:8000/api/waste/feedback/?report_id=${reportID}`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return { feedbacks: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const sendFeedback = async (data: {
  message: string;
  report_id: string;
}) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;

  try {
    const res = await axios.post(
      `http://127.0.0.1:8000/api/waste/feedback/`,
      data,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return { feedback: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const fetchUsers = async () => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;

  try {
    const res = await axios.get("http://127.0.0.1:8000/accounts/users/", {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    return { users: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const updateReportStatus = async (newReport: Report) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;

  try {
    const res = await axios.put(
      `http://127.0.0.1:8000/api/waste/reports/${newReport.id}/`,
      newReport,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return { report: res.data };
  } catch (error) {
    console.log(error);
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const updateUserRole = async (profile_id: string, role: Role) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;

  try {
    const res = await axios.put(
      `http://127.0.0.1:8000/accounts/update-user-role/?profile_id=${profile_id}`,
      { role },
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return res.data;
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const fetchSettings = async () => {
  try {
    const res = await axios.get(`http://127.0.0.1:8000/accounts/settings/`, {});
    return { settings: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const editSetting = async (setting: Setting) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;
  try {
    const res = await axios.put(
      `http://127.0.0.1:8000/accounts/settings/${setting.id}/`,
      { ...setting, value: !setting.value },
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );
    return { setting: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const fetchSpecificUsers = async (role: Role) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;

  try {
    const res = await axios.get(
      `http://127.0.0.1:8000/accounts/users?role=${role}`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return { drivers: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const createAsignment = async (assignment: object) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;
  try {
    const res = await axios.post(
      "http://127.0.0.1:8000/api/waste/assignment/",
      assignment,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return { assignment: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const fetchAsignments = async () => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;
  try {
    const res = await axios.get("http://127.0.0.1:8000/api/waste/assignment/", {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    return { assignments: res.data as any[] };
  } catch (error) {
    console.log({
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    });
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const fetchAsignmentsReports = async (report_id: string) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;
  try {
    const res = await axios.get(
      `http://127.0.0.1:8000/api/waste/assignment-report/?report_id=${report_id}`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return { a_reports: res.data as any[] };
  } catch (error) {
    console.log({
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    });
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};

export const acceptOrReject = async (report: any, rep: Report) => {
  const cookiesStore = await cookies();
  const authToken = cookiesStore.get("at")?.value;
  try {
    const res = await axios.put(
      `http://127.0.0.1:8000/api/waste/assignment-report/${report.id}/`,
      report,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    if (res.data.status === "ACCEPTED") {
      const { photo, ...rest } = rep;
      const { report } = await updateReportStatus({
        ...rest,
        status: "RESOLVED",
      });

      return { a_report: res.data, report };
    }

    return { a_report: res.data };
  } catch (error) {
    return {
      error: (error as AxiosError).response?.data ?? "Unnown error occured",
    };
  }
};
