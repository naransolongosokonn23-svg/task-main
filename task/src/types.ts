export type Status = "Complete" | "In Progress" | "To Do" | "Overdue";
export type Priority = "High" | "Medium" | "Low";
export interface Task {
  id: number;
  title: string;
  project: string;
  color: string;
  due: string;
  status: Status;
  priority: Priority;
}
export type User = {
  id: number;
  name: string;
  email: string;
  role: "Admin" | "Manager" | "Member";
  status: "Active" | "Inactive";
  color: string;
};