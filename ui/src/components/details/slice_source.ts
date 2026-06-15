import {getArgsValueByKey, type ArgsDict} from '../sql_utils/args';
import {hasArgs} from './args';
export interface CodeSourceDetail {
  code?: string;
  focus_line?: number;
}

export async function getCodeSourceDetail(
  args: ArgsDict,
): Promise<CodeSourceDetail | undefined> {
  const detail: CodeSourceDetail = {};
  if (!hasArgs(args)) {
    return detail;
  }
  const res = getArgsValueByKey(args, ['args.file', 'args.line']);
  const path = res[0];
  detail.code = await getFileSource(path as string);
  const line = Number(res[1]);
  detail.focus_line = line === null ? undefined : (line as number);
  return detail;
}

export async function getFileSource(path: string): Promise<string | undefined> {
  if (path === 'unknown') {
    console.log('path is unknown, skip get source...');
    return undefined;
  }
  // const localServer = 'http://127.0.0.1:27787';
  try {
    const response = await fetch(
      `${window.location.origin}/ccviztracer/getfilesource?path=${encodeURIComponent(path)}`,
    );
    const data = await response.json();
    // console.log(data)
    // return undefined;
    return data.message;
  } catch (err) {
    console.log('Fail to request file source');
    return undefined;
  }
}
