import type { ReactNode } from "react";

import { Table } from "../table";
import type { TableProps } from "../table";
import { withHeading } from "./content";

export interface TableLayoutProps extends TableProps {
  heading?: ReactNode;
}

/**
 * 表だけのページ。表の見た目は `Table` が持つ。
 */
export const TableLayout = ({ heading, ...table }: TableLayoutProps) =>
  withHeading(heading, <Table {...table} />);
