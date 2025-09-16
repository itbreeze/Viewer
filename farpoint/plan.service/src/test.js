const { Client } = require('node-rfc');

const client = new Client({
    user: 'EPID_INT',
    passwd: 'epid_int!@#',
    ashost: '10.130.8.13',
    client: '100',
    sysnr: '01',
    lang: 'KO'
});


(async () => {
    try {
        await client.open();  
        const result = await client.call("Z_PM_IF_SAP_CALL", {  
            I_RFCFL:'A', 
            // I_EQUNR:  '10132188',
            I_SDATE:'20240101',
            I_EDATE:'20241231',
        });        
        const data =result.ET_ZPNIDS005

        console.log(data); 

        // const result = await client.call("Z_PM_IF_EPID_NOTI", {
        //     I_DATUV:'20240422',
        //     I_DATUB: '20240422'
        // });        
        // const data =result.LT_NOTI

        // console.log(data);     

        // const result = await client.call("Z_PM_IF_EPID_ORDER", {
        //     I_DATUV:'20240422',
        //     I_DATUB: '20240422'
        // });        
        // const data =result.LT_ORDER

        // console.log(data);     



        // console.log(data.length);  
        // const tmp ='0000000000';
        // let searchKey='10259897'
        // let searchPlant ='5900'
        // // searchKey=`${tmp}${searchKey}`
        // // const foundObject = data.filter(obj=>obj.EQUNR === searchKey);
        // const foundObject = data.filter(obj=>obj.STATE === 'N');
        // // let json=JSON.stringify(foundObject);
        // // console.log(json);
        // console.log(foundObject);
    } catch (err) {
        console.error('RFC Call Error : ', err);
    } finally {
        client.close();
    }
})();