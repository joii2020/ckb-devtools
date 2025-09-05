export type Hex = string


export interface OutPoint { tx_hash: Hex; index: Hex }
export interface CellDep { out_point: OutPoint; dep_type: 'code' | 'dep_group' }
export interface Script { code_hash: Hex; hash_type: 'type' | 'data' | 'data1' | 'data2'; args: Hex }
export interface CellOutput { capacity: Hex; lock: Script; type?: Script | null }
export interface CellInput { since: Hex; previous_output: OutPoint }


export interface MockedCell {
    input: { since: Hex; previous_output: OutPoint }
    output: CellOutput
    data: Hex
    header: string | null
}


export interface MockInfo {
    inputs: MockedCell[]
    cell_deps: Array<{ cell_dep: CellDep; output: CellOutput; data: Hex; header: string | null }>
    header_deps: string[]
    extensions: unknown[]
}


export interface Transaction {
    version: Hex
    cell_deps: CellDep[]
    header_deps: string[]
    inputs: CellInput[]
    outputs: CellOutput[]
    outputs_data: Hex[]
    witnesses: Hex[]
}


export interface TxDoc { mock_info: MockInfo; tx: Transaction }