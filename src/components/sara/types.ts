
import React from "react";

export type ActionButton = {
  icon: React.ReactNode;
  text: string;
  onClick: () => void;
};

export type Message = {
  text: string;
  sender: "user" | "sara";
  options?: string[];
  actions?: ActionButton[];
};
