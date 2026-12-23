import { XMLParser } from "fast-xml-parser";

/** RSS feed types and helpers for fetching and parsing remote feeds. */

/** Normalized feed metadata and its parsed entries. */
type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

/** A parsed RSS entry with the fields used by the application. */
type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

/** Fetches an RSS document and parses its channel and valid items. */
export async function fetchFeed(feedURL: string) {

        const response = await fetch(feedURL, {
            headers : {
                "User-Agent": "gator",
            } 
        })

        if (!response.ok){
            throw new Error(`Issue with request!`);
        }
        const data = await response.text();
    
        const parser = new XMLParser({processEntities : false});
        let jsObject = parser.parse(data);

        const channel = jsObject.rss?.channel;
        if (!channel){
            throw Error(`RSS channel field missing!`);
        }

        if (!channel.title || !channel.link || !channel.description)
        {
            throw new Error(`Necessary channel data missing!`);
        }

        let items: any[] = [];
        if (channel.item) {
            items = Array.isArray(channel.item) ? channel.item : [channel.item];
        }
        
        const rssItems: RSSItem[] = [];

        for(const item of items){
            if (!item.title || !item.link || !item.description || !item.pubDate){
                continue;
            }
            
            rssItems.push({
                title: item.title,
                link: item.link,
                description: item.description,
                pubDate: item.pubDate,
            });
        }     
    
    const rss: RSSFeed = {
        channel: {
        title: channel.title,
        link: channel.link,
        description: channel.description,
        item: rssItems,
        } 
    } 

    return rss;
}