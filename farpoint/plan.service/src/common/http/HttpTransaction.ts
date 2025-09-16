import { Request, Response } from 'express'
import { Base64 } from '../Base64'
import fileUpload from 'express-fileupload'

declare global {
    type HttpQuery = { [key: string]: string }
}

export enum StatusCode {
    Ok = 200,
    Create = 201,
    Error = 400,
    NotFound = 404
}

type HttpHeader = {
    name: string
    value: number | string | ReadonlyArray<string>
}

type HttpResponse = {
    status: StatusCode
    headers?: HttpHeader[]
    body?: SafeObj | SafeObj[] | Buffer
}

export class HttpTransaction {
    public static create(req: Request, res: Response): HttpTransaction {
        return new HttpTransaction(req, res)
    }

    private constructor(req: Request, res: Response) {
        this.req = req
        this.res = res
    }

    private readonly req: Request
    private readonly res: Response

    public files(): fileUpload.FileArray | undefined {
        return this.req.files
    }

    public clientIp(): string {
        return this.req.ip
    }

    public text(): string {
        return JSON.stringify(this.body())
    }

    public body(): SafeObj {
        return this.req.body as SafeObj
    }

    private paramOverrides: Record<string, string> = {};
    private queryOverrides: Record<string, string> = {};

    // 파라미터 오버라이드
    public overrideParam(name: string, value: string): void {
        this.paramOverrides[name] = value;
    }

    // 쿼리 파라미터 오버라이드
    public overrideQuery(name: string, value: string): void {
        this.queryOverrides[name] = value;
    }

    // 기존 메서드 수정
    public query(name: string): string | undefined {
        return this.queryOverrides[name] 
            ?? this.req.query[name] as string 
            ?? undefined;
    }

    // public param(name: string): string {
    //     return this.paramOverrides[name] 
    //         ?? this.req.params[name];
    // }

    // public query(name: string): string | undefined {
    //     const value = this.req.query[name] as string

    //     if (value === undefined) {
    //         return undefined
    //     }

    //     return value
    // }

    public param(name: string): string {
        return this.req.params[name]
    }

    public method(): string {
        return this.req.method
    }

    public path(): string {
        return this.req.path
    }

    public replyBuffer(res: HttpResponse): void {
        if (res.body instanceof Buffer) {
            const contents = Base64.encode(res.body)

            this.res.status(res.status).json({ contents: contents })
        }
    }

    public replyBufferPdf(res: Buffer): void {
        this.res.contentType('application/pdf')
        this.res.send(res)
    }

    public replyFile(file: string, filename: string | undefined): void {
        if (filename) {
            this.res.status(StatusCode.Ok).download(file, filename)
            return
        }

        this.res.status(StatusCode.Ok).download(file)
    }

    public reply(res: HttpResponse): void {
        for (const header of res.headers ?? []) {
            this.res.setHeader(header.name, header.value)
        }

        if (res.body === undefined) {
            this.res.status(res.status).end()
        } else {
            this.res.status(res.status).json(res.body)
        }
    }

    public replyStream(stream: any): void {
        stream.pipe(this.res)
    }

    public redirect(url: string): void {
        this.res.redirect(url)
    }

    // 헤더 접근 메서드 추가
    public headers(): NodeJS.Dict<string | string[]> {
        return this.req.headers;
    }

    // 특정 헤더 값 조회
    public header(name: string): string | string[] | undefined {
        return this.req.header(name);
    }

    // 쿠키 파싱 메서드 추가
    public cookies(): Record<string, string> {
        return this.parseCookies(this.req.headers.cookie);
    }

    // HttpTransaction 클래스 내부에 추가
    public replyScript(scriptContent: string): void {
        // this.res.setHeader('Content-Type', 'text/html; charset=utf-8');
        // this.res.send(`
        //     <!DOCTYPE html>
        //     <html>
        //         <head>
        //             <meta charset="UTF-8">
        //         </head>
        //         <body>${scriptContent}</body>
        //     </html>
        // `);
        this.res.setHeader('Content-Type', 'application/javascript');
        this.res.send(scriptContent);
    }

    // 쿠키 설정 메서드 (응답용)
    public setCookie(name: string, value: string, options: cookie.CookieSerializeOptions = {}): void {
        const serialized = cookie.serialize(name, value, {
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            ...options
        });
        this.res.append('Set-Cookie', serialized);
    }

    // 프라이빗 쿠키 파서 구현
    private parseCookies(header?: string): Record<string, string> {
        if (!header) return {};
        
        return header.split(/;\s*/).reduce((acc, pair) => {
            const [key, ...values] = pair.split('=');
            if (!key) return acc;
            
            try {
                acc[decodeURIComponent(key)] = values.length > 0 
                    ? decodeURIComponent(values.join('=')) 
                    : '';
            } catch {
                acc[key] = values.join('=');
            }
            return acc;
        }, {} as Record<string, string>);
    }
    public getAuthorization(): string | null {
        console.log('HEADERS :',this.req.headers)
        const authHeader = this.req.header('Authorization');
        
        if(!authHeader) return null
    
        else{
            try{
                const auth = authHeader.replace('Basic ', '')
                const authString = Buffer.from(auth, 'base64').toString('utf-8');
                console.log(authString)
                if(authString !== 'kospoadmin:Kospopiadmin!') {
                    return null;
                }
            }
            catch(e){
                return null
            }
        }
    
        return 'ok'
    }
}



