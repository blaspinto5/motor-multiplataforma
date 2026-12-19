#include <algorithm>
#include <array>
#include <chrono>
#include <cstdint>
#include <iostream>
#include <vector>
using namespace std;
struct Personal {
    uint64_t id,home,job;
    uint32_t settlement;
    uint16_t role,flags;
};
struct Fact {
    uint64_t subject; // stable ID including generation
    uint32_t lastSeen; // simulation seconds within a world epoch
    uint16_t kind;
    uint8_t confidence,importance;
};
using Memory = array<Fact,16>;
static_assert(sizeof(Personal)==32 && sizeof(Fact)==16 && sizeof(Memory)==256);
int main(){
    cout<<"personal, fact, active cache (bytes): "<<sizeof(Personal)<<" "<<sizeof(Fact)<<" "<<sizeof(Memory)<<"\n";
    for(unsigned n:{200u,2000u,10000u,100000u}){
        vector<Memory> memories(n);
        for(unsigned i=0;i<n;i++) for(unsigned j=0;j<16;j++)
            memories[i][j]={i*16u+j,100+j,1,static_cast<uint8_t>((j*137+i)%256),2};
        vector<double> times;
        uint64_t checksum=0;
        for(unsigned rep=0;rep<55;rep++){
            auto t=chrono::steady_clock::now();
            uint64_t sum=0;
            for(auto const& m:memories) for(auto const& f:m)
                if(f.confidence>rep+50 && f.lastSeen+20>rep+90) sum+=f.subject;
            double ms=chrono::duration<double,milli>(chrono::steady_clock::now()-t).count();
            checksum+=sum;
            if(rep>=5) times.push_back(ms);
        }
        sort(times.begin(),times.end());
        cout<<n<<" active, cache bytes "<<n*sizeof(Memory)<<" median ms "<<times[24]<<" p95 ms "<<times[47]<<" checksum "<<checksum<<"\n";
    }
}
